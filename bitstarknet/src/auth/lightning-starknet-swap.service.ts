import { Injectable } from '@nestjs/common';
import {
  AbstractSigner,
  BitcoinNetwork,
  FromBTCLNSwapState,
  SCToken,
  SwapperFactory,
  ToBTCSwapState,
} from '@atomiqlabs/sdk';
import {
  RpcProviderWithRetries,
  StarknetInitializer,
  StarknetInitializerType,
  StarknetKeypairWallet,
  StarknetSigner,
} from '@atomiqlabs/chain-starknet';
import {
  SqliteStorageManager,
  SqliteUnifiedStorage,
} from '@atomiqlabs/storage-sqlite';
import * as fs from 'fs';
import * as path from 'path';
import {
  RpcProvider,
  Account,
  ec,
  stark,
  hash,
  CallData,
  CairoOption,
  CairoOptionVariant,
  CairoCustomEnum,
  Contract,
  defaultDeployer,
} from 'starknet';
import { PrismaService } from 'src/prisma/prisma.service';
import { uint256 } from 'starknet';
import * as bolt11 from 'bolt11';

type SwapStatus =
  | 'WAITING_FOR_PAYMENT'
  | 'PAID'
  | 'CLAIMED'
  | 'EXPIRED'
  | 'FAILED';

@Injectable()
export class LightningStarknetSwapService {
  constructor(private readonly prismaService: PrismaService) {}

  Factory = new SwapperFactory<[StarknetInitializerType]>([
    StarknetInitializer,
  ]);
  Tokens = this.Factory.Tokens;

  starknetRpc = new RpcProvider({
    nodeUrl: 'https://starknet-sepolia.public.blastapi.io/rpc/v0_9',
  });
  accountAddress =
    '0x02f02356893365D8fC0F91663A0DaE38a3f2690B616026BC52D1D4c126E008E7';
  privateKey =
    '0x07b81c2c18f4c2486e583c3b1ef05222f7d9a2a01e5fa815aeb2009004c94419';

  signingAccount = new Account({
    provider: this.starknetRpc,
    address: this.accountAddress,
    signer: this.privateKey,
  });

  swapper = this.Factory.newSwapper({
    chains: {
      STARKNET: { rpcUrl: this.starknetRpc },
    },
    bitcoinNetwork: BitcoinNetwork.TESTNET4,
    swapStorage: (chainId) =>
      new SqliteUnifiedStorage('CHAIN_' + chainId + '.sqlite3'),
    chainStorageCtor: (name) =>
      new SqliteStorageManager('STORE_' + name + '.sqlite3'),
  });

  keyPath = path.join(process.cwd(), 'secrets', 'argent-private.key');
  starknetKey = fs.existsSync(this.keyPath)
    ? fs.readFileSync(this.keyPath, 'utf8').trim()
    : StarknetKeypairWallet.generateRandomPrivateKey();

  starknetSigner = new StarknetSigner(this.signingAccount);

  UDC_ADDRESS =
    '0x02ceed65a4bd731034c01113685c831b01c15d7d432f71afb1cf1634b53a2125';

  // In-memory store for demo — replace with Redis/DB in production
  private swaps: Map<string, { swap: any; status: SwapStatus }> = new Map();

  async createSwap(userId: string, sats: bigint) {
    await this.swapper.init();

    const user = await this.prismaService.users.findUnique({
      where: { user_id: userId },
      include: { wallets: true },
    });

    if (!user || !user.wallets) {
      throw new Error('User wallet not found');
    }

    const userAddress = user.wallets.wallet_address;

    const swap = await this.swapper.swap(
      this.Tokens.BITCOIN.BTCLN,
      this.Tokens.STARKNET._TESTNET_WBTC_VESU,
      sats,
      true,
      undefined,
      userAddress,
    );

    this.swaps.set(swap.getId(), { swap, status: 'WAITING_FOR_PAYMENT' });

    this.trackSwap(swap.getId(), this.starknetSigner);

    return {
      swapId: swap.getId(),
      invoice: swap.getAddress(),
      hyperlink: swap.getHyperlink(),
    };
  }

  private async trackSwap(swapId: string, signer: AbstractSigner) {
    const entry = this.swaps.get(swapId);
    if (!entry) return;

    const { swap } = entry;

    swap.events.on('swapState', (s) => {
      console.log('Swap state changed:', FromBTCLNSwapState[s.getState()]);
    });

    console.log(`Waiting for payment on swap ${swapId}...`);
    const success = await swap.waitForPayment();
    console.log('=================', success);

    if (!success) {
      this.swaps.set(swapId, { swap, status: 'EXPIRED' });
      console.log('Invoice expired, no payment received.');
      return;
    }

    this.swaps.set(swapId, { swap, status: 'PAID' });
    console.log('LN payment detected, claiming on Starknet...');
  }

  getSwapStatus(swapId: string) {
    const entry = this.swaps.get(swapId);
    if (!entry) {
      return { swapId, status: 'NOT_FOUND' };
    }
    return { swapId, status: entry.status };
  }

  async createArgentAccount() {
    const argentXaccountClassHash =
      '0x036078334509b514626504edc9fb252328d1a240e4e948bef8d0c08dff45927f';

    const privateKeyAX = stark.randomAddress();
    const starkKeyPubAX = ec.starkCurve.getStarkKey(privateKeyAX);

    const axSigner = new CairoCustomEnum({
      Starknet: { pubkey: starkKeyPubAX },
    });
    const axGuardian = new CairoOption<unknown>(CairoOptionVariant.None);
    const AXConstructorCallData = CallData.compile({
      owner: axSigner,
      guardian: axGuardian,
    });
    const AXcontractAddress = hash.calculateContractAddressFromHash(
      starkKeyPubAX,
      argentXaccountClassHash,
      AXConstructorCallData,
      0,
    );
    return AXcontractAddress;
  }

  async getTokenBalance(tokenAddress: string, userAddress: string) {
    try {
      const erc20Abi = [
        {
          name: 'balanceOf',
          type: 'function',
          inputs: [
            {
              name: 'account',
              type: 'core::starknet::contract_address::ContractAddress',
            },
          ],
          outputs: [{ name: 'balance', type: 'core::integer::u256' }],
          state_mutability: 'view',
        },
        {
          name: 'decimals',
          type: 'function',
          inputs: [],
          outputs: [{ name: 'res', type: 'core::integer::u8' }],
          state_mutability: 'view',
        },
      ];

      const contract = new Contract({
        abi: erc20Abi,
        address: tokenAddress,
        providerOrAccount: this.starknetRpc,
      });

      const result: any = await contract.call('balanceOf', [userAddress]);
      const balanceStruct =
        result.balance ??
        (Array.isArray(result) ? { low: result[0], high: result[1] } : result);
      const balanceBN = uint256.uint256ToBN(balanceStruct);

      let decimals = 18;
      try {
        const decimalsResult: any = await contract.call('decimals');
        const decimalsValue = Array.isArray(decimalsResult)
          ? decimalsResult[0]
          : (decimalsResult.res ?? decimalsResult);
        decimals = Number(decimalsValue);
      } catch (err) {
        console.warn('Decimals not found, defaulting to 18');
      }

      const readableBalance = Number(balanceBN) / 10 ** decimals;

      return {
        tokenAddress,
        userAddress,
        balance: readableBalance,
        raw: balanceBN.toString(),
        decimals,
      };
    } catch (error) {
      console.error('Error reading token balance:', error);
      throw new Error('Failed to fetch token balance');
    }
  }

  async depositToPortfolio(userId: string, amount: bigint) {
    try {
      const user = await this.prismaService.users.findUnique({
        where: { user_id: userId },
        include: { wallets: true },
      });

      if (!user || !user.wallets) {
        throw new Error('User wallet not found for this user');
      }

      const userAddress = BigInt(user.wallets.wallet_address);

      const contractAddress =
        '0x067e7be9b491602fffa2adcc7e5685d3bae5506cef9a5696c99763bf1b98aa2a';

      // ✅ ABI updated to use u256 for amount
      const portfolioAbi = [
        {
          name: 'deposit',
          type: 'function',
          inputs: [
            { name: 'amount', type: 'core::integer::u256' },
            {
              name: 'user_address',
              type: 'core::starknet::contract_address::ContractAddress',
            },
          ],
          outputs: [],
          state_mutability: 'external',
        },
      ];

      const portfolioContract = new Contract({
        abi: portfolioAbi,
        address: contractAddress,
        providerOrAccount: this.signingAccount,
      });

      const low = amount & ((1n << 128n) - 1n);
      const high = amount >> 128n;

      const calldata = CallData.compile({
        amount: { low, high },
        user_address: userAddress,
      });

      console.log('Deposit calldata:', calldata);

      const tx = await portfolioContract.invoke('deposit', calldata);
      await this.starknetRpc.waitForTransaction(tx.transaction_hash);

      return {
        success: true,
        txHash: tx.transaction_hash,
        message: `Deposit of ${amount} units completed successfully.`,
      };
    } catch (error: any) {
      console.error('Deposit error:', error);
      throw new Error(error.message || 'Failed to execute deposit transaction');
    }
  }

  async getPortfolioBalance(userId: string) {
    const user = await this.prismaService.users.findUnique({
      where: { user_id: userId },
      include: { wallets: true },
    });

    if (!user?.wallets?.wallet_address) {
      throw new Error('User wallet address not found');
    }

    const userAddress = BigInt(user.wallets.wallet_address);

    const contractAddress =
      '0x067e7be9b491602fffa2adcc7e5685d3bae5506cef9a5696c99763bf1b98aa2a';

    const portfolioAbi = [
      {
        name: 'fetch_wallet_balance',
        type: 'function',
        inputs: [
          {
            name: 'user_address',
            type: 'core::starknet::contract_address::ContractAddress',
          },
        ],
        outputs: [{ type: 'core::integer::u64' }],
        state_mutability: 'view',
      },
    ];

    const portfolioContract = new Contract({
      abi: portfolioAbi,
      address: contractAddress,
      providerOrAccount: this.starknetRpc,
    });

    const result: any = await portfolioContract.call('fetch_wallet_balance', [
      userAddress,
    ]);

    return result;
  }

  async stakeInVault(userId: string, amount: bigint) {
    try {
      const user = await this.prismaService.users.findUnique({
        where: { user_id: userId },
        include: { wallets: true },
      });

      if (!user?.wallets?.wallet_address) {
        throw new Error('User wallet not found');
      }

      const userAddress = BigInt(user.wallets.wallet_address);
      const contractAddress =
        '0x067e7be9b491602fffa2adcc7e5685d3bae5506cef9a5696c99763bf1b98aa2a';

      // ✅ Updated ABI — use u256 for amount
      const abi = [
        {
          name: 'stake',
          type: 'function',
          inputs: [
            { name: 'amount', type: 'core::integer::u256' },
            {
              name: 'user_address',
              type: 'core::starknet::contract_address::ContractAddress',
            },
          ],
          outputs: [],
          state_mutability: 'external',
        },
      ];

      const vaultContract = new Contract({
        abi,
        address: contractAddress,
        providerOrAccount: this.signingAccount,
      });

      // ✅ Split bigint into u256 {low, high}
      const low = amount & ((1n << 128n) - 1n);
      const high = amount >> 128n;

      const calldata = CallData.compile({
        amount: { low, high },
        user_address: userAddress,
      });

      console.log('Stake calldata:', calldata);

      const tx = await vaultContract.invoke('stake', calldata);
      await this.starknetRpc.waitForTransaction(tx.transaction_hash);

      return {
        success: true,
        txHash: tx.transaction_hash,
        message: `Successfully staked ${amount} units in vault.`,
      };
    } catch (error: any) {
      console.error('Stake error:', error);
      throw new Error(error.message || 'Failed to execute stake transaction');
    }
  }

  async getStakedBalance(userId: string) {
    const user = await this.prismaService.users.findUnique({
      where: { user_id: userId },
      include: { wallets: true },
    });

    if (!user?.wallets?.wallet_address) {
      throw new Error('User wallet address not found');
    }

    const userAddress = BigInt(user.wallets.wallet_address);

    const contractAddress =
      '0x067e7be9b491602fffa2adcc7e5685d3bae5506cef9a5696c99763bf1b98aa2a'; // your vault/portfolio contract

    const portfolioAbi = [
      {
        name: 'fetch_staked_balance',
        type: 'function',
        inputs: [
          {
            name: 'user_address',
            type: 'core::starknet::contract_address::ContractAddress',
          },
        ],
        outputs: [{ type: 'core::integer::u64' }],
        state_mutability: 'view',
      },
    ];

    const portfolioContract = new Contract({
      abi: portfolioAbi,
      address: contractAddress,
      providerOrAccount: this.starknetRpc,
    });

    const result: any = await portfolioContract.call('fetch_staked_balance', [
      userAddress,
    ]);

    return result;
  }

  async unstakeFromVault(userId: string, amount: bigint) {
    try {
      const user = await this.prismaService.users.findUnique({
        where: { user_id: userId },
        include: { wallets: true },
      });

      if (!user?.wallets?.wallet_address) {
        throw new Error('User wallet not found');
      }

      const userAddress = BigInt(user.wallets.wallet_address);
      const contractAddress =
        '0x067e7be9b491602fffa2adcc7e5685d3bae5506cef9a5696c99763bf1b98aa2a';

      // ✅ Updated ABI — amount is u256
      const abi = [
        {
          name: 'unstake',
          type: 'function',
          inputs: [
            { name: 'amount', type: 'core::integer::u256' },
            {
              name: 'user_address',
              type: 'core::starknet::contract_address::ContractAddress',
            },
          ],
          outputs: [],
          state_mutability: 'external',
        },
      ];

      const vaultContract = new Contract({
        abi,
        address: contractAddress,
        providerOrAccount: this.signingAccount,
      });

      // ✅ Convert bigint → u256 { low, high }
      const low = amount & ((1n << 128n) - 1n);
      const high = amount >> 128n;

      const calldata = CallData.compile({
        amount: { low, high },
        user_address: userAddress,
      });

      console.log('Unstake calldata:', calldata);

      const tx = await vaultContract.invoke('unstake', calldata);
      await this.starknetRpc.waitForTransaction(tx.transaction_hash);

      return {
        success: true,
        txHash: tx.transaction_hash,
        message: `Successfully unstaked ${amount} units from vault.`,
      };
    } catch (error: any) {
      console.error('Unstake error:', error);
      throw new Error(error.message || 'Failed to execute unstake transaction');
    }
  }

  async withdrawFromVault(userId: string, amount: bigint) {
    const user = await this.prismaService.users.findUnique({
      where: { user_id: userId },
      include: { wallets: true },
    });

    if (!user?.wallets?.wallet_address)
      throw new Error('User wallet not found');

    const userAddress = BigInt(user.wallets.wallet_address);
    const contractAddress =
      '0x067e7be9b491602fffa2adcc7e5685d3bae5506cef9a5696c99763bf1b98aa2a';

    const abi = [
      {
        name: 'withdraw',
        type: 'function',
        inputs: [
          { name: 'amount', type: 'core::integer::u256' },
          {
            name: 'user_address',
            type: 'core::starknet::contract_address::ContractAddress',
          },
        ],
        outputs: [],
        state_mutability: 'external',
      },
    ];

    const vaultContract = new Contract({
      abi,
      address: contractAddress,
      providerOrAccount: this.signingAccount,
    });

    const low = amount & ((1n << 128n) - 1n);
    const high = amount >> 128n;

    const calldata = CallData.compile({
      amount: { low, high },
      user_address: userAddress,
    });

    console.log('Withdraw calldata:', calldata);

    const tx = await vaultContract.invoke('withdraw', calldata);
    await this.starknetRpc.waitForTransaction(tx.transaction_hash);

    return { success: true, txHash: tx.transaction_hash };
  }

  decodeInvoice(invoice: string) {
    const decoded = bolt11.decode(invoice);

    // Find the amount (in millisatoshis)
    const amountMilliSats = decoded.millisatoshis
      ? BigInt(decoded.millisatoshis)
      : undefined;

    const sats = amountMilliSats ? amountMilliSats / 1000n : undefined;

    return {
      satoshis: sats?.toString() ?? 'N/A',
      paymentHash: decoded.tags.find((t) => t.tagName === 'payment_hash')?.data,
      description: decoded.tags.find((t) => t.tagName === 'description')?.data,
      expirySeconds:
        decoded.tags.find((t) => t.tagName === 'expiry')?.data ?? 3600,
      timestamp: decoded.timestamp,
      payee: decoded.payeeNodeKey,
      network: decoded.prefix, // e.g. "lnbc", "lntb" for testnet
    };
  }

  // Starknet → Lightning (user withdraws)
  async swapToLightning(bolt11: string) {
    await this.swapper.init();

    const starknetLightningRpc = new RpcProvider({
      nodeUrl: 'https://starknet-sepolia.public.blastapi.io/rpc/v0_9',
    });

    const signingLightningAccount = new Account({
      provider: starknetLightningRpc,
      address: this.accountAddress,
      signer: this.privateKey,
    });

    const starknetLightningSigner = new StarknetSigner(signingLightningAccount);

    const swap = await this.swapper.swap(
      this.Tokens.STARKNET._TESTNET_WBTC_VESU,
      this.Tokens.BITCOIN.BTCLN,
      '0',
      false,
      '0x02f02356893365d8fc0f91663a0dae38a3f2690b616026bc52d1d4c126e008e7',
      bolt11,
    );

    swap.events.on('swapState', (s) =>
      console.log('Swap state changed:', ToBTCSwapState[s.getState()]),
    );

    await swap.commit(starknetLightningSigner);
    const success = await swap.waitForPayment();

    if (!success) {
      console.log('Swap failed, refunding...');
      await swap.refund(starknetLightningSigner);
      return { status: 'FAILED' };
    }

    console.log('Swap completed successfully');
    return { swapId: swap.getId(), status: 'SUCCESS' };
  }
}

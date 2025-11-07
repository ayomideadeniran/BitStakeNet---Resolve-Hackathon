Let’s refine the **user flow with Chipi SDK** for this **BTC staking app**.

---

# 🔄 User Flow: BTC → StarkNet → Staking App (with Chipi SDK)

## **Stage 1: Onboarding**

1. **Login**

   - Alice logs in to your dApp with Google (or another identity provider).
   - Chipi SDK **creates/retrieves her invisible StarkNet wallet** (no seed phrase).
   - She sets a PIN/passkey for wallet access.

---

## **Stage 2: Bridge BTC into StarkNet**

2. **Request Deposit Address**

   - Alice enters “Bridge 0.1 BTC.”
   - dApp (via Chipi SDK + your relayer) shows her a BTC deposit address.

3. **Send BTC**

   - Alice sends 0.1 BTC from her normal Bitcoin wallet to that address.

4. **Proof & Mint gBTC**

   - Your relayer monitors Bitcoin → waits for confirmations.
   - Relayer submits proof to StarkNet bridge contract.
   - Bridge mints **0.1 gBTC** into Alice’s invisible StarkNet wallet.

💡 _With Chipi SDK, Alice doesn’t even know she has a StarkNet wallet — she just sees “0.1 gBTC” balance inside your app._

---

## **Stage 3: Stake gBTC**

5. **Choose Staking Pool**

   - Alice sees available staking options (e.g. “Stake gBTC for 5% APY”).

6. **Stake**

   - She clicks “Stake 0.1 gBTC.”
   - Chipi SDK handles:

     - `approve()` + `stake()` contract calls.
     - Transaction signing with invisible wallet.
     - Gasless submission via Chipi paymaster.

   - Your staking contract locks Alice’s gBTC.

💡 _Alice only sees a Web2-like flow: she presses a button, enters her PIN, and it “just works.”_

---

## **Stage 4: Rewards**

7. **Rewards Accrue**

   - Your staking contract issues rewards over time (could be in gBTC, governance tokens, or both).

8. **Claim Rewards**

   - Alice clicks “Claim Rewards.”
   - Chipi SDK builds & signs the claim transaction.
   - Paymaster covers gas.
   - Rewards appear in Alice’s invisible wallet balance.

---

## **Stage 5: Unstake & Bridge Out**

9. **Unstake**

   - Alice decides to exit staking.
   - She clicks “Unstake 0.1 gBTC.”
   - SDK submits the unstake transaction, gBTC returns to her wallet.

10. **Bridge Back to Bitcoin**

    - Alice clicks “Withdraw BTC.”
    - SDK submits a `burn(gBTC)` transaction on StarkNet Bridge.
    - Relayer sees the burn event → broadcasts unlock transaction on Bitcoin.
    - Alice’s BTC wallet receives **0.1 BTC back**.

---

# 🧭 Key Advantages with Chipi

- **No Web3 complexity**: Alice never installs MetaMask or a StarkNet wallet.
- **Gasless staking**: All StarkNet calls are paymaster-sponsored.
- **One login**: Identity (Google, etc.) maps directly to an invisible wallet.
- **Smooth UX**: To Alice, it feels like she’s just moving BTC in/out and staking.
- **Developer benefits**: You manage staking logic + see analytics in Chipi dashboard.

---

👉 Do you want me to **adapt your PlantUML diagram** into a version that shows this **BTC → StarkNet → Staking flow with Chipi SDK** so you can visualize the architecture?

Perfect. Since you’re building a **BTC staking dApp on Starknet with Garden SDK**, let’s tabulate the **essential Cairo contract functions** you’ll need.
Left column = function name, right column = what it does (explicit).

---

| **Function Name**                                                   | **Essence of the Function**                                                                                                                                       |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `initialize(owner: ContractAddress)`                                | Sets the contract owner/admin when deployed. Required for access control.                                                                                         |
| `deposit_stake(amount: Uint256)`                                    | Allows a user to deposit `gBTC` (Garden’s BTC representation on Starknet) into the staking pool. Uses ERC-20 `transferFrom`. Updates user balance and pool total. |
| `withdraw_stake(amount: Uint256)`                                   | Lets a user withdraw staked BTC (gBTC) if the lock-up conditions are met. Reduces user balance and transfers gBTC back.                                           |
| `claim_rewards()`                                                   | Allows a user to claim accumulated staking rewards (could be in gBTC, STRK, ETH, or a custom token). Resets their reward balance.                                 |
| `get_staked_balance(user: ContractAddress) -> Uint256`              | Returns the total BTC (gBTC) staked by a given user. Pure view function for frontend queries.                                                                     |
| `get_pending_rewards(user: ContractAddress) -> Uint256`             | Returns the amount of rewards a user has accrued but not yet claimed.                                                                                             |
| `update_rewards(user: ContractAddress)`                             | Internal helper to update user’s reward balance based on staking time, amount, and reward rate. Called during deposit/withdraw/claim.                             |
| `set_reward_rate(rate: Uint256)`                                    | Admin-only. Updates the reward rate (e.g., % per block or per second). Useful if your pool economics change.                                                      |
| `pause_contract()` / `unpause_contract()`                           | Admin-only. Emergency stop in case of bugs/exploits. Disables deposits/withdrawals while paused.                                                                  |
| `total_staked() -> Uint256`                                         | Returns the total gBTC locked in the contract across all users.                                                                                                   |
| `stake_start_time(user: ContractAddress) -> felt252`                | Tracks when a user started staking (needed if rewards depend on duration).                                                                                        |
| `lockup_period() -> felt252`                                        | (Optional) Returns minimum staking duration required before withdrawal. Can be constant or configurable.                                                          |
| `add_reward_tokens(amount: Uint256)`                                | Admin funds the pool with reward tokens (if not inflationary). Ensures there’s liquidity for payouts.                                                             |
| `recover_unclaimed_tokens(token: ContractAddress, amount: Uint256)` | Admin-only. Lets the owner recover excess tokens sent by mistake (e.g., someone transfers ETH to the contract).                                                   |

---

👉 These are the **core functions** for a staking dApp.
Everything else (BTC bridging, ERC-20 compliance, SPV proofs) is handled by **Garden SDK**.

Would you like me to **map this into a minimal Cairo 1.0 contract skeleton** (with function signatures, storage vars, and events) so you can see how it all ties together?

Nice — now we’re getting into **frontend integration** 🚀

Your NestJS service (`LightningStarknetSwapService`) is backend logic. The React UI will call into it and guide the user through the Lightning → Starknet swap.

Here’s the workflow step by step 👇

---

## 1. Backend (NestJS service you wrote)

Your service:

- Initializes the `swapper`.
- Creates a swap.
- Gets the **LN invoice** (`swap.getAddress()`).
- Waits for payment.
- After payment, runs `commit` + `claim`.
- Sends tokens to the Starknet address.

---

## 2. Frontend (React UI)

The React app should:

### 🔹 Step 1: Start a swap

- User picks:

  - Amount of sats (e.g. 3000).
  - Destination Starknet address (or you hardcode Chipi wallet).

- Call your NestJS API endpoint:

  ```http
  POST /api/swap
  { "amount": 3000, "dstToken": "STRK" }
  ```

### 🔹 Step 2: Show LN invoice to pay

- Backend returns the swap ID + **Lightning invoice** (from `swap.getAddress()`).
- UI displays it:

  - As a **QR code** (so user can scan with BlueWallet / Phoenix).
  - As copyable text.

```tsx
import QRCode from "react-qr-code";

function InvoiceDisplay({ invoice }) {
  return (
    <div className="flex flex-col items-center space-y-4">
      <QRCode value={invoice} />
      <p className="text-sm break-words">{invoice}</p>
    </div>
  );
}
```

---

### 🔹 Step 3: Poll or subscribe for swap status

- Backend tracks `swap.events.on("swapState", ...)`.

- Expose an endpoint like:

  ```http
  GET /api/swap/:id/status
  ```

  returning states like:

  - `WAITING_FOR_PAYMENT`
  - `PAID`
  - `CLAIMED`

- Frontend polls this endpoint every few seconds (or via WebSocket).

- Show progress to the user with a stepper UI:

  1. ⏳ Waiting for payment
  2. ⚡ Payment received
  3. ✅ Tokens claimed on Starknet

---

### 🔹 Step 4: Show completion

- Once `CLAIMED`, UI shows:

  - ✅ Success
  - The Starknet transaction hash
  - A link to Starkscan (e.g. `https://sepolia.starkscan.co/tx/<hash>`)

```tsx
function Success({ txHash, address }) {
  return (
    <div className="space-y-2">
      <p>✅ Swap complete!</p>
      <p>
        Tokens delivered to <b>{address}</b>
      </p>
      <a
        href={`https://sepolia.starkscan.co/tx/${txHash}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 underline"
      >
        View on Starkscan
      </a>
    </div>
  );
}
```

---

## 3. UI Flow Summary

1. User enters sats amount → React calls `/api/swap`.
2. API responds with invoice + swapId.
3. UI shows QR code invoice.
4. User pays from LN wallet.
5. React polls `/api/swap/:id/status`.
6. When status is `CLAIMED`, UI shows success + link to Starkscan.

---

⚡ TL;DR:

- Backend = swap engine.
- Frontend = invoice display + progress tracker + success screen.

---

👉 Do you want me to write you a **minimal end-to-end example** (NestJS endpoint + React component) so you can see exactly how the invoice flows from backend to frontend?

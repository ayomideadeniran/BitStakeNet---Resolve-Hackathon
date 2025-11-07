# COMMANDS

- 0x060c38f8f5c3bc1181565d3b8eebd41c86ed08fd7b702f8ae451e45ef49ee7e8 - Public key

`starkli signer keystore from-key bitstakenet.json`

`starkli account fetch 0x02f02356893365D8fC0F91663A0DaE38a3f2690B616026BC52D1D4c126E008E7 --rpc https://starknet-sepolia.public.blastapi.io/rpc/v0_8 --output bitstakenet_account.json`

`starkli declare target/dev/bitstarknet_PortfolioComponent.contract_class.json --rpc https://starknet-sepolia.public.blastapi.io/rpc/v0_8 --account bitstakenet_account.json --keystore bitstakenet.json`(0x0089099a9a6a89d18060c8a1794e6083a42740c282f710bf7bc45f45f165a823)

`starkli declare target/dev/bitstarknet_PortfolioComponent.contract_class.json --rpc https://starknet-sepolia.public.blastapi.io/rpc/v0_8 --account bitstakenet_account.json --keystore bitstakenet.json` (0x0089099a9a6a89d18060c8a1794e6083a42740c282f710bf7bc45f45f165a823)

`starkli deploy 0x0089099a9a6a89d18060c8a1794e6083a42740c282f710bf7bc45f45f165a823 --rpc https://starknet-sepolia.public.blastapi.io/rpc/v0_8 --account bitstakenet_account.json --keystore bitstakenet.json` (0x067e7be9b491602fffa2adcc7e5685d3bae5506cef9a5696c99763bf1b98aa2a)

`starkli declare target/dev/bitstarknet_PortfolioContract.contract_class.json --rpc https://starknet-sepolia.public.blastapi.io/rpc/v0_8 --account bitstakenet_account.json --keystore bitstakenet.json` (0x0418bf9a7d291e1f99515a76e2b6de7a64786f4b7eae0d80635cb02087d0f980)

`sncast invoke --url https://starknet-sepolia.public.blastapi.io/rpc/v0_8 --contract-address 0x067e7be9b491602fffa2adcc7e5685d3bae5506cef9a5696c99763bf1b98aa2a --function upgrade --arguments '0x0418bf9a7d291e1f99515a76e2b6de7a64786f4b7eae0d80635cb02087d0f980'`

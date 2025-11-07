// use bitstarknet::bitstakenet::{IPortfolioDispatcher, IPortfolioDispatcherTrait};
// use snforge_std_deprecated::{ContractClassTrait, DeclareResultTrait, declare};
// use starknet::ContractAddress;

// fn contract() -> IPortfolioDispatcher {
//     let contract = declare("PortfolioContract").unwrap().contract_class();
//     let constructor_args: Array<felt252> = array![];

//     let (contract_address, _) = contract.deploy(@constructor_args).unwrap();
//     let dispatcher = IPortfolioDispatcher { contract_address };
//     dispatcher
// }

// #[test]
// fn test_deposit() {
//     let dispatcher = contract();
//     let user_address: ContractAddress = 123.try_into().unwrap();
//     dispatcher.deposit(2000, user_address);
//     let user_amount = dispatcher.fetch_wallet_balance(user_address);
//     assert(user_amount == 2000, 'User amount should be 2000');
// }

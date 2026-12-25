# SmartPool.near contracts

## Structure
* `pool` contains the smart contract responsible for issuing NEP-141 tokens
* `controller` deploys pool contracts and manages permissions for the pool contracts, as well as keeps track of existing pool contracts that have been deployed

## Building
`build.sh` needs Rust 1.95 or newer with the `wasm32-unknown-unknown` target, and
[cargo-near](https://github.com/near/cargo-near) 0.24 or newer. The finished
contracts are written to `target/contracts`. Run it before `test.sh`: the
controller embeds the compiled pool contract.

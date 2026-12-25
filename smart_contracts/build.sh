#!/bin/bash
set -e

# near-sdk only targets the chain when cargo-near sets `--cfg near`. cargo-near also runs wasm-opt.
OUT=target/wasm32-unknown-unknown/release

# Build the pool contract
echo "Building pool contract..."
cargo near build non-reproducible-wasm --no-abi --manifest-path pool/Cargo.toml --out-dir target/contracts

# The controller embeds this file at compile time.
mkdir -p "$OUT"
cp target/contracts/pool.wasm "$OUT/pool_optimized.wasm"

# Build the controller contract
echo "Building controller contract..."
cargo near build non-reproducible-wasm --no-abi --manifest-path controller/Cargo.toml --out-dir target/contracts

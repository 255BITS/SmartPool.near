# SmartPool.near

SmartPool.near is an intelligent, autonomous pool of resources that allows for optimized deposits and withdrawals, with assets liquidated or invested on demand. Each pool operates under an intelligent agent, which continuously runs optimizations based on specific market dynamics—such as prediction markets in this example.

## Project Overview

The SmartPool.near framework is designed to manage pooled funds intelligently by:
- **Handling Deposits**: Assets are invested as they enter the pool, following the agent's strategies to maximize returns.
- **Processing Withdrawals**: Assets are liquidated upon withdrawal requests, ensuring efficient cash-out while balancing the pool’s positions.
- **Optimizing Investments**: Each pool’s underlying agent continuously evaluates the current market landscape, making buy/sell decisions, adjusting holdings, and optimizing the pool’s allocations to enhance performance.

In this example, the agent is configured to optimize holdings within a prediction market, where it uses probability-based decisions to invest in and divest from positions intelligently.

## Project Structure

### 1. **Agent**
- **Path**: `agent/`
- **Description**: This Python script serves as the pool’s main intelligent agent. It interfaces with the NEAR AI API and Polymarket API to retrieve prediction market data and decide the best course of action for each position.
- **Features**:
  - Makes strategic buy/sell recommendations based on live market data.
  - Outputs formatted responses to update the oracle on market analysis and recommended actions.
  - Can be used separately for one-off prediction market help

### 2. **Oracle**
- **Path**: `oracle/`
- **Description**: The oracle acts as the SmartPool’s job manager, continuously running to process deposits, withdrawals, and buy/sell jobs. It interacts with the Pool API, handling fund rebalancing and orchestrating transactions across various assets.
- **Capabilities**:
  - Connects with the NEAR AI prediction market assistant to optimize positions.
  - Balances portfolio holdings based on current market data, calculating returns and executing trades.
  - Supports USDC and NEAR transactions, along with the calculation of VPT (Value Per Token) for deposits and withdrawals.

### 3. **Next.js Web Application**
- **Path**: `app/`
- **URL**: [smartpool.255labs.xyz](https://smartpool.255labs.xyz)
- **Description**: The Next.js web application offers a frontend interface for users to interact with the SmartPool, displaying real-time insights on market trends, predictions, and job processing.

### 4. **Smart Contracts**
- **Path**: `smart_contracts/`
- **Description**: Rust-based NEAR smart contracts will facilitate the pool’s intelligent deposit and withdrawal processes. These contracts will autonomously manage the fund’s liquidity by executing delayed transactions based on the agent's market optimization.

## NEAR AI Agent

The NEAR AI agent is live and can be accessed at: [https://app.near.ai/agents/smartpool.near/prediction-market-assistant/0.1.0](https://app.near.ai/agents/smartpool.near/prediction-market-assistant/0.1.0).

The agent’s main functions are:
- **Monitoring Market Events**: Continuously tracks prediction market events and gathers data.
- **Optimizing Holdings**: Evaluates market conditions to make informed buy/sell decisions.
- **Reporting to Oracle**: Provides actionable insights in JSON format for the oracle to act upon.

## Deployment and Environment Variables

### Services

The job service, located in `app/src/services/jobService.js`, is responsible for creating, fetching, and updating jobs, allowing the oracle to monitor and act upon queued actions effectively.

## Running the Project

### Agent
This will give recommendations given a polymarket prediction market. See it live at: [https://app.near.ai/agents/smartpool.near/prediction-market-assistant/0.1.0](https://app.near.ai/agents/smartpool.near/prediction-market-assistant/0.1.0).

### Oracle

```bash
python3 oracle/main.py
```

#### Environment Variables

- `SMARTPOOL_URL`: URL for the Pool API Client.
- `NEAR_CONFIG`: Configuration for NEARAI authorization. See nearai for details.
- `NEARAI_CALLBACK_URL`: Callback URL for NEAR AI integration.

### Next.js Application
From the app/ directory, install dependencies and start the development server:

```bash
npm install
npm run dev
```

### Smart Contract

Build with cargo.


# License
MIT

## TLS trust maintenance (2026-10-21)

The [eMudhra intermediate-key compromise](https://emudhra.we-have-a-problem.com/)
affects outbound server requests to NEAR RPC, Polymarket and other HTTPS APIs.
The deployed Next.js service runs directly on Netcup; its trust policy is owned
by [255labs infrastructure](https://github.com/255BITS/deploy/tree/master/255labs).
Install that host prerequisite **before merging this PR**: the main-branch workflow
normally deploys the app. The 2026-10-21 live audit found `smartpool` disabled
and inactive. Keep it parked: the updated deployment entrypoint refuses to revive
it automatically, and reactivation requires a separate operator decision. Install
its reviewed service mirror while preserving that state. The launcher preserves existing `NODE_OPTIONS` and adds
`--use-openssl-ca`, with the patched system bundle selected explicitly.

For the alternative Docker deployment, both image stages now inherit Alpine
`ca-certificates >= 20261020-r0` and exclusive OpenSSL trust. Rebuild with
`docker build --pull --no-cache -t smartpool:tls-fixed app`; the previous image's
filesystem does not inherit a host CA update. Node 22 replaces the unsupported
Node 18 base. Validate migrations, Prisma and the Next build in staging before
using this alternative deployment. Preserve other `NODE_OPTIONS` if overriding
the container environment; retain `--use-openssl-ca`. `--use-system-ca` and
`NODE_EXTRA_CA_CERTS` add roots and cannot remove compromised bundled trust.

The `oracle/` Python client is a separate runtime: update its host CA package
first, then install `oracle/requirements.txt` using that patched bundle, e.g.
`PIP_CERT=/etc/ssl/certs/ca-certificates.crt python -m pip install -r oracle/requirements.txt`.
It now requires `certifi >= 2026.10.19`. Restart any independently hosted oracle
and test its actual interpreter; the Netcup app inventory does not include an
oracle service. The `agent/` code uses Python `urllib` inside the NEAR AI hosted
agent environment: that provider/operator must patch its OS trust store and
restart the agent separately. A Next.js redeploy cannot update those clients.

Before closing the rollout, use the infrastructure `tools/check-tls-trust.py`
against the deployed Node interpreter and each oracle/hosted-agent interpreter.
Require successful ordinary HTTPS and certificate failures for all twelve
incident probes, including AAA cross-signs. Check the app's read-only market and
RPC requests without submitting a transaction. Update operators' browsers and
wallet clients separately. Updating this source does not establish that any
of those production checks have passed.

The [2026-10-21 Node security release](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases)
includes a native CA fix in Node 22.23.4. As of 2026-10-22 its
`22.23.4-alpine3.23` image is published for Linux amd64 and arm64. The alternative
Dockerfile now pins the later `22.24.0-alpine3.25` security release, a
multi-platform image, by digest and retains exclusive patched OS trust. This
prepares the image source; it does not activate Netcup or a separate oracle/hosted agent. The parked Netcup service's system Node
20.19.2 still needs a supported-runtime decision before any separately authorized
reactivation.

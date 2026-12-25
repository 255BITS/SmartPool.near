import { NetworkId, EVMWalletChain } from '@/config';
import { createAppKit } from "@reown/appkit";
import { defineChain } from "@reown/appkit/networks";
import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";
import { OptionsController } from "@reown/appkit-controllers";

// Config
const near = defineChain({
  id: EVMWalletChain.chainId,
  caipNetworkId: `eip155:${EVMWalletChain.chainId}`,
  chainNamespace: "eip155",
  name: EVMWalletChain.name,
  nativeCurrency: {
    decimals: 18,
    name: "NEAR",
    symbol: "NEAR",
  },
  rpcUrls: {
    default: { http: [EVMWalletChain.rpc] },
    public: { http: [EVMWalletChain.rpc] },
  },
  blockExplorers: {
    default: {
      name: "NEAR Explorer",
      url: EVMWalletChain.explorer,
    },
  },
  testnet: NetworkId === "testnet",
});

// Get your projectId at https://cloud.reown.com
const projectId = '5bb0fe33763b3bea40b8d69e4269b4ae';

// AppKit adds the WalletConnect and injected connectors itself, and restores the
// login state on page reload.
const wagmiAdapter = new WagmiAdapter({ projectId, networks: [near] });

export const wagmiConfig = wagmiAdapter.wagmiConfig;

// Modal for login. NEAR only supports plain Ethereum accounts, so leave out the
// options that create smart contract accounts. createAppKit has no switch for Base
// Account, which would otherwise open when a user picks Base from the wallet list.
OptionsController.setEnableBaseAccount(false);
export const web3Modal = createAppKit({
  adapters: [wagmiAdapter],
  projectId,
  networks: [near],
  defaultNetwork: near,
  enableCoinbase: false,
  features: {
    email: false,
    socials: false,
    swaps: false,
    onramp: false,
  },
});

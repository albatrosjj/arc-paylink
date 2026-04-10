import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-ethers";
import "@nomicfoundation/hardhat-ignition-ethers";
import * as dotenv from "dotenv";

dotenv.config();

const config: HardhatUserConfig = {
  solidity: "0.8.20",
  networks: {
    arcTestnet: {
      type: "http",
      url: "https://5042002.rpc.thirdweb.com",
      accounts: [process.env.PRIVATE_KEY!],
      chainId: 5042002,
    },
  },
};

export default config;

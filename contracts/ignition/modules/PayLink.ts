import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const USDC_ARC_TESTNET = "0x3600000000000000000000000000000000000000";

const PayLinkModule = buildModule("PayLinkModule", (m) => {
  const paylink = m.contract("PayLink", [USDC_ARC_TESTNET]);
  return { paylink };
});

export default PayLinkModule;

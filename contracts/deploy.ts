import { network } from "hardhat";
import { JsonRpcProvider, Wallet, ContractFactory } from "ethers";
import { readFileSync } from "fs";
import * as dotenv from "dotenv";

dotenv.config();

async function main() {
  const USDC = "0x3600000000000000000000000000000000000000";
  
  const provider = new JsonRpcProvider("https://5042002.rpc.thirdweb.com/5ed891c7b5c6e16703a77290df84b7ab");
  const wallet = new Wallet(process.env.PRIVATE_KEY!, provider);
  
  const artifact = JSON.parse(readFileSync("./artifacts/contracts/PayLink.sol/PayLink.json", "utf8"));
  
  console.log("Deploy ediliyor...");
  console.log("Cüzdan adresi:", wallet.address);
  
  const factory = new ContractFactory(artifact.abi, artifact.bytecode, wallet);
  const contract = await factory.deploy(USDC);
  
  await contract.waitForDeployment();
  
  console.log("PayLink deploy edildi:", await contract.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

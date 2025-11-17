import { network } from "hardhat";
import logger, { logGroup } from "./utils/logger.js";

const { viem } = await network.connect({
  network: "hardhatOp",
  chainType: "op",
});

logger.info("Sending transaction using the OP chain type");

const publicClient = await viem.getPublicClient();
const [senderClient] = await viem.getWalletClients();

await logGroup("Transaction Preparation", async () => {
  logger.info(`Sending 1 wei from ${senderClient.account.address} to itself`);

  const l1Gas = await publicClient.estimateL1Gas({
    account: senderClient.account.address,
    to: senderClient.account.address,
    value: 1n,
  });

  logger.info(`Estimated L1 gas: ${l1Gas}`);
});

await logGroup("Transaction Execution", async () => {
  logger.info("Sending L2 transaction");
  const tx = await senderClient.sendTransaction({
    to: senderClient.account.address,
    value: 1n,
  });

  await publicClient.waitForTransactionReceipt({ hash: tx });

  logger.info("Transaction sent successfully");
});

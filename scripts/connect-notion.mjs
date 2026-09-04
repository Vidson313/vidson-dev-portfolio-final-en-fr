import { Composio } from "@composio/core";

async function main() {
  const composio = new Composio();
  const userId = "test-user-vidson";

  console.log("Requesting Notion connect link for user:", userId);

  // Create connection request / link for notion
  const connectionRequest = await composio.connectedAccounts.link({
    userUuid: userId,
    authConfig: {
      type: "use_composio_managed_auth",
    },
    appName: "notion",
  });

  console.log("\n=== CONNECT LINK ===");
  console.log("Please authorize Notion using this link:");
  console.log(connectionRequest.redirectUrl || connectionRequest.url || connectionRequest);
  console.log("====================\n");

  console.log("Connection Request ID:", connectionRequest.connectionRequestId || connectionRequest.id || "N/A");
}

main().catch((err) => {
  console.error("Error creating connect link:", err.message);
});

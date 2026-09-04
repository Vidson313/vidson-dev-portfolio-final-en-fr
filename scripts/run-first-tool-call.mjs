import { Composio } from "@composio/core";

async function main() {
  const composio = new Composio();
  const userId = "test-user-vidson";

  console.log("1. Checking connection status for userId:", userId);
  const connections = await composio.connectedAccounts.list({
    userUuid: userId,
  });

  console.log("Connected accounts count:", connections?.items?.length || 0);
  if (connections?.items) {
    for (const item of connections.items) {
      console.log(`- App: ${item.appName || item.toolkit?.slug || item.toolkit}, Status: ${item.status}, ID: ${item.id}`);
    }
  }

  console.log("\n2. Creating session and executing first tool call...");
  const session = await composio.create(userId);

  console.log("Session created. Executing NOTION_FETCH_DATA...");
  const result = await session.execute({
    toolSlug: "NOTION_FETCH_DATA",
    arguments: {
      fetch_type: "all",
      page_size: 5,
    },
  });

  console.log("\n=== FIRST REAL TOOL CALL RESULT ===");
  console.log("Success:", result.success);
  console.log("Log ID / Execution ID:", result.logId || result.id || "N/A");
  console.log("Data:", JSON.stringify(result.data || result.response || result, null, 2));
}

main().catch((err) => {
  console.error("Execution error:", err.message);
  if (err.stack) console.error(err.stack);
});

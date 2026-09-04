import { Composio } from "@composio/core";

async function main() {
  const composio = new Composio();
  const userId = "test-user-vidson";

  console.log("1. Creating Composio session for user:", userId);
  const session = await composio.create(userId);
  console.log("Session created successfully. Session ID:", session.sessionId || session.id || "Active");

  console.log("\n2. Checking Notion toolkit & connection status...");
  // Check tools available in the session
  const tools = await session.tools();
  console.log(`Available tools count in session: ${tools?.length || 0}`);

  // Let's check connected accounts for notion
  try {
    const connections = await composio.connectedAccounts.list({
      userUuid: userId,
    });
    console.log("User connections count:", connections?.items?.length || 0);
  } catch (e) {
    console.log("Connected accounts check:", e.message);
  }
}

main().catch((err) => {
  console.error("Error executing Composio test:", err.message);
  if (err.response) {
    console.error("Response details:", err.response.data);
  }
});

import { Composio } from "@composio/core";

async function main() {
  const composio = new Composio();
  const userId = "test-user-vidson";

  const session = await composio.create(userId);
  const authResponse = await session.authorize("notion");

  console.log("SESSION_ID:" + (session.sessionId || session.id));
  console.log("AUTH_URL:" + authResponse.redirectUrl);
  console.log("ACCOUNT_ID:" + authResponse.id);
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});

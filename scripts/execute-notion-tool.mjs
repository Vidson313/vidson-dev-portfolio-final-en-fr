import { Composio } from "@composio/core";

async function main() {
  const composio = new Composio();
  const userId = "test-user-vidson";

  const session = await composio.create(userId);
  console.log("=== COMPOSIO NOTION AUTH ===");
  console.log("Session created ID:", session.sessionId || session.id);

  const authResponse = await session.authorize("notion");
  console.log("\n🔗 لطفا روی لینک زیر کلیک کنید و دسترسی Notion را تایید کنید:");
  console.log("----------------------------------------------------------------");
  console.log(authResponse.redirectUrl);
  console.log("----------------------------------------------------------------\n");

  console.log("⏳ در حال انتظار برای تکمیل احراز هویت (حداکثر ۲ دقیقه)...");

  // Wait for the user to complete the OAuth flow
  const connectedAccount = await authResponse.waitForConnection({
    timeout: 120000,
  });

  console.log("✅ اکانت Notion با موفقیت متصل شد!");
  console.log("Connected Account ID:", connectedAccount.id || connectedAccount);

  console.log("\n🚀 در حال اجرای اولین Tool Call واقعی (NOTION_FETCH_DATA / NOTION_SEARCH_NOTION_PAGE)...");

  const execResult = await session.execute({
    toolSlug: "NOTION_FETCH_DATA",
    arguments: {
      fetch_type: "all",
      page_size: 5,
    },
  });

  console.log("\n=== نتیجه اجرای ابزار (Tool Call Result) ===");
  console.log("وضعیت موفقیت:", execResult.success);
  console.log("Log / Request ID:", execResult.logId || execResult.requestId || "N/A");
  console.log("پاسخ دریافتی:", JSON.stringify(execResult.data || execResult.response || execResult, null, 2));
}

main().catch((err) => {
  console.error("خطا در فرآیند:", err.message);
  if (err.stack) {
    console.error(err.stack);
  }
});

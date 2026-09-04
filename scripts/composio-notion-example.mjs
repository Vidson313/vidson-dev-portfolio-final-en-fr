import { Composio } from "@composio/core";

/**
 * نمونه استاندارد اجرای ابزارهای Composio در کدبیس
 * بدون نیاز به هاردکد کردن کلید (کلید از COMPOSIO_API_KEY خوانده می‌شود)
 */
async function main() {
  const composio = new Composio();
  const userId = "test-user-vidson";

  // ۱. ایجاد یا بازیابی سشن کاربر
  const session = await composio.create(userId);
  console.log(`[Composio] سشن فعال شد: ${session.sessionId || session.id}`);

  // ۲. اجرای ابزار Notion برای خواندن صفحات
  console.log("[Composio] در حال فراخوانی ابزار NOTION_FETCH_DATA...");
  const result = await session.execute("NOTION_FETCH_DATA", {
    fetch_type: "all",
    page_size: 5,
  });

  if (result.error) {
    console.error("[Composio] خطا در اجرا:", result.error);
    return;
  }

  console.log(`[Composio] لاگ آی‌دی: ${result.logId}`);
  console.log("\n--- صفحات دریافت شده از Notion ---");
  const items = result.data?.values || result.data?.results || [];
  for (const item of items) {
    console.log(`• ${item.title || item.id} (${item.type})`);
  }
}

main().catch(console.error);

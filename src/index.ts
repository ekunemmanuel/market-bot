import { bot, setupCommands } from "./telegram/bot";
import { startScheduler } from "./scheduler";

console.log("🚀 Wysemarket Intel Bot starting...");

setupCommands();
startScheduler();

// bot.start() keeps the process alive via long polling
bot.start({
  onStart: (info) => {
    console.log(`✅ Bot connected as @${info.username}`);
    console.log(`📡 Internal chat: ${process.env.INTERNAL_CHAT_ID}`);
    console.log(`📢 Public channel: ${process.env.PUBLIC_CHAT_ID ?? "not configured"}`);
  },
});

// Create a dummy HTTP server for PaaS compatibility (like your custom local PaaS, Heroku, Render)
// Most platforms require a web server to bind to process.env.PORT, otherwise they kill the deployment.
const PORT = process.env.PORT || 3000;
Bun.serve({
  port: PORT,
  fetch(req) {
    return new Response("🤖 Wysemarket Intel Bot is running and healthy!", { status: 200 });
  },
});
console.log(`🌐 Health check server listening on port ${PORT}`);

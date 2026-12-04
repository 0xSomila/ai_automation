import "dotenv/config";
import readline from "node:readline";
import { MemoryStore } from "../src/db/memory.js";
import { SupabaseStore } from "../src/db/supabase.js";
import { MemoryBackend } from "../src/booking/memory.js";
import { MemoryNotifier } from "../src/channel/notifier.js";
import { handleMessage } from "../src/handler.js";

// Terminal chat with the receptionist. It uses an in-memory store without
// Supabase credentials and persists messages and bookings when they are set.
// Usage: npm run chat            (defaults to the meridian config)
//        npm run chat -- salon   (any client slug under clients/)
const store =
  process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY
    ? new SupabaseStore()
    : new MemoryStore();
const deps = { store, backend: new MemoryBackend(), notifier: new MemoryNotifier() };
const slug = process.argv[2] || "meridian";
const from = "dev-user";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
console.log(
  `\nChatting with "${slug}" using ${store instanceof SupabaseStore ? "Supabase" : "memory"} storage. Type a message, or "exit".\n`,
);

function ask(): void {
  rl.question("you: ", async (text) => {
    if (text.trim().toLowerCase() === "exit") return rl.close();
    try {
      const reply = await handleMessage(deps, { businessSlug: slug, from, text });
      console.log(`\nbot: ${reply}\n`);
    } catch (e) {
      console.error("error:", (e as Error).message);
    }
    ask();
  });
}
ask();

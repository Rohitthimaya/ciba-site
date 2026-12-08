import { readFileSync } from "fs";
import os from "os";
import { createClient } from "@supabase/supabase-js";
import { storeEventPoster } from "../lib/eventPoster.mjs";

function originForPosters() {
  let url;
  try {
    url = new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000");
  } catch {
    url = new URL("http://localhost:3000");
  }
  const host = url.hostname;
  if (host === "localhost" || host === "127.0.0.1") {
    for (const entries of Object.values(os.networkInterfaces())) {
      for (const entry of entries || []) {
        if (entry.family === "IPv4" && !entry.internal) {
          url.hostname = entry.address;
          return url.origin;
        }
      }
    }
  }
  return url.origin;
}

function loadEnv(file) {
  const env = {};
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!match) continue;
    env[match[1]] = match[2].trim().replace(/^["']|["']$/g, "");
  }
  return env;
}

const env = loadEnv(new URL("../admin/.env.local", import.meta.url));
process.env.NEXT_PUBLIC_SITE_URL = env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_SITE_URL;
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const ids = process.argv.slice(2).filter((arg) => /^[0-9a-f-]{36}$/i.test(arg));
let query = supabase.from("events").select("*").eq("published", true);
if (ids.length) query = query.in("id", ids);
const { data, error } = await query;
if (error) {
  console.error(error.message);
  process.exit(1);
}

const origin = originForPosters();
let stored = 0;
for (const row of data || []) {
  try {
    const poster = await storeEventPoster(supabase, row, origin);
    stored += 1;
    console.log(`${stored}/${data.length} ${row.title} ${poster.imageUrl}`);
  } catch (err) {
    console.error(`failed ${row.id} ${row.title}: ${err.message}`);
  }
}
console.log(`stored ${stored} of ${data?.length || 0}`);

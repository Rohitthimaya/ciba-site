import os from "os";

function lanIPv4() {
  for (const entries of Object.values(os.networkInterfaces())) {
    for (const entry of entries || []) {
      if (entry.family === "IPv4" && !entry.internal) return entry.address;
    }
  }
  return "";
}

function isLocalHost(host) {
  const name = String(host || "").split(":")[0];
  return !name || name === "localhost" || name === "127.0.0.1" || name === "::1";
}

/** Public site origin a phone can open. Localhost becomes this computer's LAN address. */
export function scanOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  let url;
  try {
    url = new URL(configured);
  } catch {
    url = new URL("http://localhost:3000");
  }
  if (isLocalHost(url.host)) {
    const lan = lanIPv4();
    if (lan) url.hostname = lan;
  }
  return url.origin;
}

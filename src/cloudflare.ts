import { Buffer } from "node:buffer";
import type { CloudflareHttpRequest } from "./types.js";

/** Preserve binary payloads represented as one Latin-1 character per byte in JSON; text uses UTF-8. */
export function cloudflareBodyBytes(request: CloudflareHttpRequest): Buffer {
  const contentType = Object.entries(request.headers).find(([name]) => name.toLowerCase() === "content-type")?.[1] ?? "";
  if (contentType.split(";", 1)[0].trim().toLowerCase() !== "application/octet-stream") {
    return Buffer.from(request.body, "utf8");
  }
  for (let i = 0; i < request.body.length; i++) {
    if (request.body.charCodeAt(i) > 255) throw new Error("onestop: binary Cloudflare body contains a non-byte character");
  }
  return Buffer.from(request.body, "latin1");
}

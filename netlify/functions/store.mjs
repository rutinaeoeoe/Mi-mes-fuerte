import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore("plan");
  const k = new URL(req.url).searchParams.get("k") || "";
  if (!/^[a-z0-9_]+$/.test(k)) return new Response("bad key", { status: 400 });
  const isPhoto = k.startsWith("photo_");

  if (req.method === "POST") {
    if (isPhoto) {
      const buf = await req.arrayBuffer();
      if (buf.byteLength > 6_000_000) return new Response("too big", { status: 413 });
      await store.set(k, buf);
    } else {
      await store.set(k, await req.text());
    }
    return new Response("ok");
  }

  if (isPhoto) {
    const b = await store.get(k, { type: "arrayBuffer" });
    if (!b) return new Response("", { status: 404 });
    return new Response(b, { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=31536000" } });
  }
  const t = await store.get(k);
  return new Response(t || "{}", { headers: { "content-type": "application/json", "cache-control": "no-store" } });
};

export const config = { path: "/api/store" };

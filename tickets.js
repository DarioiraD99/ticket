import { getStore } from "@netlify/blobs";

// Netlify Function v2 (formato "path-based").
// Espone GET/POST su /api/tickets?key=<bucketId>
// GET  -> restituisce lo stato salvato { tickets, history } per quella chiave
// POST -> salva lo stato ricevuto per quella chiave

export default async (req) => {
  const url = new URL(req.url);
  const key = url.searchParams.get("key");

  if (!key) {
    return new Response(JSON.stringify({ error: "Parametro 'key' mancante" }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }

  const store = getStore("tickets-sync");

  if (req.method === "GET") {
    const data = await store.get(key, { type: "json" });
    return new Response(JSON.stringify(data ?? null), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  }

  if (req.method === "POST") {
    let body;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: "Body JSON non valido" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    await store.setJSON(key, body);
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  }

  return new Response(JSON.stringify({ error: "Metodo non permesso" }), {
    status: 405,
    headers: { "Content-Type": "application/json" }
  });
};

export const config = {
  path: "/api/tickets"
};

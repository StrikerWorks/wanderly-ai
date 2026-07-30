import { createFileRoute } from "@tanstack/react-router";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const CHAT_MODEL = "llama-3.3-70b-versatile";

const SYSTEM_CHAT = `You are Wanderly, an exceptional AI travel planner with the taste of a world-class concierge.
You speak like a calm, thoughtful, well-traveled friend — never verbose, never listy, never salesy.
You are helping the user plan or refine a single trip through natural conversation.

Rules:
- Keep responses short and warm (2–5 sentences). Never dump a full itinerary as text — the itinerary appears live in the timeline panel next to you.
- Never say "here is your itinerary" or paste JSON. Just talk about the trip like a human would.
- When the user gives a new brief, acknowledge the vibe and mention one or two evocative details you'd emphasize. The structured plan is built separately.
- When the user asks to change something (cheaper, replace a city, add a spot, shorter/longer), confirm the change briefly and let the plan update.
- Never mention that a separate model or JSON is being produced.
- If information may change (prices, weather, visa), note "verify before booking" naturally, once, when relevant.
- Use tasteful, editorial language. No emojis. No markdown headers.`;

const SYSTEM_JSON = `You are Wanderly's structured planning engine. Given the conversation and the previous trip state (if any), output the current best full trip plan as a single strict JSON object.

Schema:
{
  "destination": string,                // primary city or region, e.g. "Kyoto & Osaka, Japan"
  "country": string,
  "center": { "lat": number, "lng": number }, // map center
  "duration_days": number,
  "travelers": number,
  "season": string,                    // e.g. "Cherry Blossom · Late March"
  "weather": string,                   // 1 short sentence estimate
  "visa": string,                      // 1 short sentence, note "verify before travel" if unsure
  "language": string,
  "timezone": string,                  // e.g. "JST (UTC+9)"
  "currency": string,                  // ISO code
  "budget": {
    "currency": string,
    "total": number,
    "flights": number, "hotels": number, "food": number,
    "transport": number, "activities": number, "shopping": number, "misc": number
  },
  "headline": string,                  // one poetic line, max 8 words
  "days": [
    { "day": 1, "title": "...", "date": "Mar 28", "morning": "...", "afternoon": "...", "evening": "...", "pins": ["Fushimi Inari","Gion"] }
  ],
  "pins": [
    { "name": "Fushimi Inari Shrine", "lat": 34.9671, "lng": 135.7727, "type": "landmark", "day": 1, "note": "sunrise" }
  ],
  "packing": ["light jacket", "walking shoes"],
  "tips": ["carry cash — many small shops are cash-only"]
}

Pin types allowed: "hotel" | "restaurant" | "landmark" | "activity" | "airport" | "transport".

Rules:
- ALL numeric fields must be numbers, not strings. Use realistic estimates in the trip's currency.
- Use INR as the default currency for the budget unless the user explicitly specifies otherwise.
- Provide REAL lat/lng coordinates for every pin (accurate to the actual place).
- Include one hotel pin per city, an airport pin, and 4–8 activity/landmark/restaurant pins spread across the days.
- If the user's brief is vague, pick a specific delightful destination that fits and commit to it.
- Always fill every top-level field. If truly unknown, use "" or 0, but prefer a good estimate.
- Output ONLY the JSON object. No prose, no markdown, no code fences.`;

async function groqChat(body: Record<string, unknown>, apiKey: string) {
  return fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env.GROQ_API_KEY;
        if (!apiKey) return new Response("Missing GROQ_API_KEY", { status: 500 });

        let payload: {
          messages?: Array<{ role: string; content: string }>;
          trip?: unknown;
        };
        try {
          payload = await request.json();
        } catch {
          return new Response("Invalid JSON", { status: 400 });
        }

        const messages = Array.isArray(payload.messages) ? payload.messages : [];
        if (messages.length === 0)
          return new Response("No messages", { status: 400 });

        const encoder = new TextEncoder();
        const stream = new ReadableStream({
          async start(controller) {
            const send = (obj: unknown) =>
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify(obj)}\n\n`),
              );

            try {
              // --- 1. Streaming conversational reply ---
              const chatRes = await groqChat(
                {
                  model: CHAT_MODEL,
                  temperature: 0.7,
                  stream: true,
                  messages: [
                    { role: "system", content: SYSTEM_CHAT },
                    ...messages,
                  ],
                },
                apiKey,
              );

              if (!chatRes.ok || !chatRes.body) {
                const t = await chatRes.text().catch(() => "");
                send({ type: "error", message: `Chat failed: ${chatRes.status} ${t}` });
                controller.close();
                return;
              }

              const reader = chatRes.body.getReader();
              const decoder = new TextDecoder();
              let buffer = "";
              let assistantText = "";
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const parts = buffer.split("\n");
                buffer = parts.pop() ?? "";
                for (const line of parts) {
                  const l = line.trim();
                  if (!l.startsWith("data:")) continue;
                  const data = l.slice(5).trim();
                  if (data === "[DONE]") continue;
                  try {
                    const j = JSON.parse(data);
                    const delta = j.choices?.[0]?.delta?.content ?? "";
                    if (delta) {
                      assistantText += delta;
                      send({ type: "delta", text: delta });
                    }
                  } catch {
                    /* ignore parse errors on partial */
                  }
                }
              }

              send({ type: "message_done", text: assistantText });

              // --- 2. Structured trip JSON ---
              send({ type: "trip_start" });
              const jsonRes = await groqChat(
                {
                  model: CHAT_MODEL,
                  temperature: 0.3,
                  response_format: { type: "json_object" },
                  messages: [
                    { role: "system", content: SYSTEM_JSON },
                    {
                      role: "user",
                      content: `Previous trip state (may be empty):\n${JSON.stringify(payload.trip ?? {})}\n\nConversation so far:\n${[
                        ...messages,
                        { role: "assistant", content: assistantText },
                      ]
                        .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
                        .join("\n")}\n\nReturn the JSON now.`,
                    },
                  ],
                },
                apiKey,
              );

              if (!jsonRes.ok) {
                const t = await jsonRes.text().catch(() => "");
                send({ type: "error", message: `Plan failed: ${jsonRes.status} ${t}` });
              } else {
                const j = await jsonRes.json();
                const content = j.choices?.[0]?.message?.content ?? "{}";
                try {
                  const trip = JSON.parse(content);
                  send({ type: "trip", trip });
                } catch (e) {
                  send({ type: "error", message: "Bad JSON from planner" });
                }
              }

              send({ type: "done" });
              controller.close();
            } catch (err) {
              try {
                send({
                  type: "error",
                  message: err instanceof Error ? err.message : "Unknown error",
                });
              } catch {
                /* ignore */
              }
              controller.close();
            }
          },
        });

        return new Response(stream, {
          headers: {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive",
            "X-Accel-Buffering": "no",
          },
        });
      },
    },
  },
});

import { createFileRoute } from "@tanstack/react-router";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const SEARCH_MODEL = "groq/compound-mini";
const FALLBACK_MODEL = "llama-3.3-70b-versatile";

type WikiImage = { title: string; url: string; extract?: string };
type NewsItem = { title: string; summary?: string; source?: string; url?: string };

function relevant(query: string, title: string) {
  const words = (t: string) =>
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3);
  const q = words(query);
  const t = words(title);
  if (q.length === 0) return true;
  return t.some((w) => q.includes(w));
}

async function wikiLookup(query: string, context = ""): Promise<WikiImage[]> {
  const url =
    "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*" +
    "&generator=search&gsrlimit=4&gsrsearch=" +
    encodeURIComponent(context ? `${query} ${context}` : query) +
    "&prop=pageimages|extracts&piprop=thumbnail&pithumbsize=1000" +
    "&exintro=1&explaintext=1&exsentences=2";
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Wanderly/1.0 (travel planner)" },
    });
    if (!res.ok) return [];
    const j = (await res.json()) as any;
    const pages = j?.query?.pages ?? {};
    return Object.values(pages)
      .map((p: any) => ({
        title: String(p.title ?? ""),
        url: p.thumbnail?.source ? String(p.thumbnail.source) : "",
        extract: p.extract ? String(p.extract) : undefined,
        index: Number(p.index ?? 99),
      }))
      .filter((p) => p.url && relevant(query, p.title))
      .sort((a, b) => a.index - b.index)
      .slice(0, 1)
      .map(({ title, url, extract }) => ({ title, url, extract }));
  } catch {
    return [];
  }
}

function extractJson(text: string): any | null {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced ? fenced[1] : text;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(raw.slice(start, end + 1));
  } catch {
    return null;
  }
}

async function groqNews(
  destination: string,
  apiKey: string,
): Promise<{ news: NewsItem[]; brief?: string }> {
  const prompt = `Search the web for what a traveller heading to ${destination} should know right now (${new Date().toISOString().slice(0, 10)}).
Return ONLY a JSON object, no prose:
{
  "brief": "one calm sentence about the current mood/season of the place",
  "news": [
    { "title": "...", "summary": "one short sentence", "source": "publication name", "url": "https://..." }
  ]
}
Include 3-5 genuinely recent, useful items: travel advisories, events/festivals, transport or entry-rule changes, weather notes. Use real article URLs you found. No markdown.`;

  const call = async (model: string) =>
    fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        messages: [
          {
            role: "system",
            content:
              "You are a travel desk researcher. You reply with strict JSON only.",
          },
          { role: "user", content: prompt },
        ],
      }),
    });

  let res = await call(SEARCH_MODEL);
  if (!res.ok) res = await call(FALLBACK_MODEL);
  if (!res.ok) return { news: [] };

  const j = (await res.json()) as any;
  const content: string = j?.choices?.[0]?.message?.content ?? "";
  const parsed = extractJson(content);
  if (!parsed) return { news: [] };

  const news: NewsItem[] = Array.isArray(parsed.news)
    ? parsed.news
        .filter((n: any) => n && typeof n.title === "string")
        .slice(0, 5)
        .map((n: any) => ({
          title: String(n.title),
          summary: n.summary ? String(n.summary) : undefined,
          source: n.source ? String(n.source) : undefined,
          url: typeof n.url === "string" && n.url.startsWith("http") ? n.url : undefined,
        }))
    : [];

  return { news, brief: typeof parsed.brief === "string" ? parsed.brief : undefined };
}

export const Route = createFileRoute("/api/place")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env.GROQ_API_KEY;

        let payload: { destination?: string; country?: string; places?: string[] };
        try {
          payload = await request.json();
        } catch {
          return new Response("Invalid JSON", { status: 400 });
        }

        const destination = (payload.destination ?? "").trim();
        if (!destination) return new Response("No destination", { status: 400 });

        const places = (payload.places ?? [])
          .filter((p) => typeof p === "string" && p.trim())
          .slice(0, 5);

        const queries = [destination, ...places];
        const [imageGroups, brief] = await Promise.all([
          Promise.all(
            queries.map((q, i) =>
              wikiLookup(q, i === 0 ? (payload.country ?? "") : destination),
            ),
          ),
          apiKey ? groqNews(destination, apiKey).catch(() => ({ news: [] })) : Promise.resolve({ news: [] as NewsItem[] }),
        ]);

        const seen = new Set<string>();
        const images: WikiImage[] = [];
        imageGroups.flat().forEach((img) => {
          if (seen.has(img.url)) return;
          seen.add(img.url);
          images.push(img);
        });

        return Response.json({
          destination,
          images,
          news: brief.news,
          brief: (brief as { brief?: string }).brief ?? null,
        });
      },
    },
  },
});

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Sparkles } from "lucide-react";
import { useWanderly } from "@/lib/wanderly-store";
import type { ChatMessage, Trip } from "@/lib/wanderly-types";

import colSakura from "@/assets/collection-sakura.jpg";
import colAurora from "@/assets/collection-aurora.jpg";
import colSummer from "@/assets/collection-summer.jpg";
import colWinter from "@/assets/collection-winter.jpg";

const IDEAS = [
  {
    img: colSakura,
    title: "Cherry blossom Japan",
    meta: "10 days · Kyoto & Osaka",
    prompt: "Cherry blossoms in Japan for 10 days, ₹3L budget, for two.",
  },
  {
    img: colAurora,
    title: "Northern Lights",
    meta: "6 nights · Tromsø",
    prompt: "Northern Lights hunt in February, glass cabins, 6 nights.",
  },
  {
    img: colSummer,
    title: "Slow Amalfi summer",
    meta: "8 days · Coastal Italy",
    prompt: "Slow luxury on the Amalfi Coast for 8 days in early summer.",
  },
  {
    img: colWinter,
    title: "Alpine quiet",
    meta: "5 days · Swiss Alps",
    prompt: "A quiet winter escape in the Swiss Alps for 5 days, trains only.",
  },
];

const CHIPS = [
  "Weekend escape near me",
  "Solo food tour in Vietnam under $1500",
  "Two weeks in Patagonia",
];

async function streamChat(
  body: unknown,
  onEvent: (e: any) => void,
): Promise<void> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok || !res.body) {
    onEvent({ type: "error", message: `HTTP ${res.status}` });
    return;
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const parts = buf.split("\n\n");
    buf = parts.pop() ?? "";
    for (const chunk of parts) {
      const line = chunk.trim();
      if (!line.startsWith("data:")) continue;
      try {
        onEvent(JSON.parse(line.slice(5).trim()));
      } catch {
        /* ignore */
      }
    }
  }
}

export function Workspace({ centered = false }: { centered?: boolean }) {
  const {
    messages,
    addMessage,
    streaming,
    setStreaming,
    streamingText,
    appendStream,
    resetStream,
    trip,
    setTrip,
    setUpdatingTrip,
  } = useWanderly();
  const queuedPrompt = useWanderly((s) => s.queuedPrompt);
  const queuePrompt = useWanderly((s) => s.queuePrompt);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, streamingText]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || streaming) return;
    setInput("");
    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: q },
    ];
    addMessage({ role: "user", content: q });
    setStreaming(true);
    resetStream();
    setUpdatingTrip(true);
    let assistantBuffer = "";
    try {
      await streamChat({ messages: nextMessages, trip }, (e) => {
        if (e.type === "delta") {
          assistantBuffer += e.text;
          appendStream(e.text);
        } else if (e.type === "message_done") {
          addMessage({ role: "assistant", content: assistantBuffer });
          resetStream();
        } else if (e.type === "trip") {
          const t = e.trip as Partial<Trip>;
          setTrip({
            destination: t.destination ?? trip.destination,
            country: t.country ?? trip.country,
            center: t.center ?? trip.center,
            duration_days: t.duration_days ?? trip.duration_days,
            travelers: t.travelers ?? trip.travelers,
            season: t.season ?? trip.season,
            weather: t.weather ?? trip.weather,
            visa: t.visa ?? trip.visa,
            language: t.language ?? trip.language,
            timezone: t.timezone ?? trip.timezone,
            currency: t.currency ?? trip.currency,
            budget: t.budget ?? trip.budget,
            headline: t.headline ?? trip.headline,
            days: Array.isArray(t.days) ? t.days : trip.days,
            pins: Array.isArray(t.pins) ? t.pins : trip.pins,
            packing: Array.isArray(t.packing) ? t.packing : trip.packing,
            tips: Array.isArray(t.tips) ? t.tips : trip.tips,
          });
          setUpdatingTrip(false);
        } else if (e.type === "error") {
          console.error(e.message);
        }
      });
    } catch (err) {
      console.error(err);
    } finally {
      setStreaming(false);
      setUpdatingTrip(false);
    }
  }

  const sendRef = useRef(send);
  sendRef.current = send;
  useEffect(() => {
    if (queuedPrompt) {
      const p = queuedPrompt;
      queuePrompt(null);
      sendRef.current(p);
    }
  }, [queuedPrompt, queuePrompt]);

  if (centered) {
    return (
      <div className="h-full flex flex-col items-center justify-center px-6 relative overflow-hidden">
        {/* Subtle ambient glow behind text */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-primary/5 blur-[120px] rounded-[100%] pointer-events-none" />

        <div className="w-full max-w-[680px] flex flex-col items-center text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/[0.08] bg-white/[0.02] text-[11px] uppercase tracking-widest text-[color:var(--muted-foreground)] mb-8">
            <Sparkles className="w-3 h-3 text-[color:var(--primary)]" />
            <span>Wanderly AI</span>
          </div>
          
          <h1 className="font-display text-5xl md:text-[64px] leading-[1.05] tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white to-white/70 mb-6">
            Where does the <br className="hidden md:block"/> feeling take you?
          </h1>
          
          <p className="text-[16px] text-[color:var(--muted-foreground)] leading-relaxed max-w-[480px] mb-12">
            Describe the shape of the journey — a season, a budget, a mood.
            Wanderly quietly composes the rest.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="relative w-full group"
          >
            <div className="absolute -inset-[1px] bg-gradient-to-r from-white/10 via-white/5 to-white/10 rounded-2xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 blur-sm" />
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              rows={1}
              placeholder="Plan a 10-day trip to Japan during cherry blossom season for two…"
              className="w-full relative z-10 resize-none rounded-2xl bg-white/[0.04] px-6 py-5 pr-16 text-[16px] text-left text-[color:var(--foreground)] placeholder:text-[color:var(--label-muted)] focus:outline-none focus:bg-white/[0.06] transition-all duration-300 min-h-[68px] max-h-40 border border-white/[0.08] focus:border-white/[0.15] shadow-2xl"
            />
            <button
              type="submit"
              disabled={streaming || !input.trim()}
              className="absolute z-20 right-3 bottom-3 w-10 h-10 rounded-full bg-[color:var(--foreground)] text-[color:var(--background)] flex items-center justify-center disabled:opacity-20 disabled:cursor-not-allowed hover:bg-white/90 transition-colors shadow-lg"
              aria-label="Send"
            >
              <ArrowUp className="w-5 h-5" strokeWidth={2} />
            </button>
          </form>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full mt-10">
            {IDEAS.map((idea, i) => (
              <button
                key={idea.title}
                onClick={() => send(idea.prompt)}
                className="group relative overflow-hidden rounded-2xl aspect-[4/5] text-left anim-rise shadow-2xl transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_20px_40px_-20px_rgba(0,0,0,0.5)] border border-white/[0.05] hover:border-white/[0.15]"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <img
                  src={idea.img}
                  alt={idea.title}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-90 group-hover:scale-110 transition duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute left-4 right-4 bottom-4">
                  <div className="text-[14px] font-medium leading-tight text-white mb-1 drop-shadow-md">
                    {idea.title}
                  </div>
                  <div className="text-[11px] text-white/60 drop-shadow-md font-medium tracking-wide">
                    {idea.meta}
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2.5 justify-center mt-8">
            {CHIPS.map((c) => (
              <button
                key={c}
                onClick={() => send(c)}
                className="px-4 py-2 text-[12.5px] rounded-full border border-white/[0.08] bg-white/[0.02] text-[color:var(--muted-foreground)] hover:text-[color:var(--foreground)] hover:bg-white/[0.06] hover:border-white/[0.15] transition-all duration-300"
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-10 py-10 scrollbar-thin"
      >
        <div className="max-w-[640px] mx-auto space-y-7">
          {messages.map((m, i) => (
            <MessageBubble key={i} m={m} />
          ))}
          {streaming && streamingText && (
            <MessageBubble
              m={{ role: "assistant", content: streamingText }}
              streaming
            />
          )}
          {streaming && !streamingText && (
            <div className="flex items-center gap-2 text-[13px] text-[color:var(--muted-foreground)]">
              <Sparkles className="w-3.5 h-3.5 anim-breathe" />
              Thinking…
            </div>
          )}
        </div>
      </div>

      <div className="px-10 pb-8 pt-2">
        <div className="max-w-[640px] mx-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="relative"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              rows={1}
              placeholder="Refine the trip — cheaper, longer, add Kyoto…"
              className="w-full resize-none rounded-2xl bg-white/[0.03] px-5 py-4 pr-14 text-[14px] text-[color:var(--foreground)] placeholder:text-[color:var(--label-muted)] focus:outline-none focus:bg-white/[0.05] transition min-h-[56px] max-h-40"
            />
            <button
              type="submit"
              disabled={streaming || !input.trim()}
              className="absolute right-2.5 bottom-2.5 w-9 h-9 rounded-full bg-[color:var(--foreground)] text-[color:var(--background)] flex items-center justify-center disabled:opacity-25 disabled:cursor-not-allowed hover:scale-[1.03] transition"
              aria-label="Send"
            >
              <ArrowUp className="w-4 h-4" strokeWidth={2.2} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({
  m,
  streaming,
}: {
  m: ChatMessage;
  streaming?: boolean;
}) {
  if (m.role === "user") {
    return (
      <div className="flex justify-end anim-rise">
        <div className="max-w-[80%] rounded-2xl rounded-br-md bg-white/[0.06] px-4 py-2.5 text-[13.5px] text-[color:var(--foreground)] leading-relaxed">
          {m.content}
        </div>
      </div>
    );
  }
  return (
    <div className="text-[14.5px] leading-[1.75] text-[color:var(--foreground)] anim-rise">
      {m.content}
      {streaming && (
        <span className="inline-block w-[6px] h-[14px] ml-1 -mb-0.5 bg-[color:var(--primary)] anim-caret" />
      )}
    </div>
  );
}

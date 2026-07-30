import { useEffect, useRef, useState } from "react";
import { ExternalLink, Newspaper } from "lucide-react";
import { useWanderly } from "@/lib/wanderly-store";

type PlaceImage = { title: string; url: string; extract?: string };
type NewsItem = { title: string; summary?: string; source?: string; url?: string };
type PlaceData = { images: PlaceImage[]; news: NewsItem[]; brief?: string | null };

export function DiscoverPanel() {
  const destination = useWanderly((s) => s.trip.destination);
  const country = useWanderly((s) => s.trip.country);
  const pins = useWanderly((s) => s.trip.pins);
  const [data, setData] = useState<PlaceData | null>(null);
  const [loading, setLoading] = useState(false);
  const lastKey = useRef<string>("");

  useEffect(() => {
    if (!destination) return;
    const key = destination;
    if (lastKey.current === key) return;
    lastKey.current = key;

    const places = pins.slice(0, 5).map((p) => p.name);
    setLoading(true);
    setData(null);
    fetch("/api/place", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ destination, country, places }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [destination, country, pins]);

  if (!destination) return null;

  const images = data?.images ?? [];
  const news = data?.news ?? [];

  return (
    <div className="px-6 pt-2 pb-10">
      {data?.brief && (
        <p className="text-[13.5px] leading-relaxed text-[color:var(--muted-foreground)] mb-6 max-w-md">
          {data.brief}
        </p>
      )}

      {loading && (
        <div className="grid grid-cols-2 gap-2 mb-8">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton-shimmer aspect-4/3 rounded-xl" />
          ))}
        </div>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-2 mb-9">
          {images.slice(0, 6).map((img, i) => (
            <figure
              key={img.url}
              className={`relative overflow-hidden rounded-xl anim-rise ${
                i === 0 ? "col-span-2 aspect-16/9" : "aspect-4/3"
              }`}
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <img
                src={img.url}
                alt={`${img.title} — ${destination}`}
                loading="lazy"
                className="w-full h-full object-cover transition duration-700 hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/5 to-transparent" />
              <figcaption className="absolute left-3 right-3 bottom-2.5 text-[11.5px] leading-snug text-white/90">
                {img.title}
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {loading && (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <div className="skeleton-shimmer h-3 w-3/4 rounded" />
              <div className="skeleton-shimmer h-2 w-full rounded" />
            </div>
          ))}
        </div>
      )}

      {news.length > 0 && (
        <>
          <div className="text-eyebrow mb-3 flex items-center gap-2">
            <Newspaper className="w-3 h-3" /> On the ground
          </div>
          <div className="space-y-1">
            {news.map((n, i) => {
              const Wrapper: any = n.url ? "a" : "div";
              return (
                <Wrapper
                  key={i}
                  {...(n.url
                    ? { href: n.url, target: "_blank", rel: "noreferrer noopener" }
                    : {})}
                  className="group block rounded-xl px-3 py-3 -mx-3 hover:bg-white/[0.03] transition anim-rise"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className="flex items-start gap-2">
                    <span className="flex-1 text-[13.5px] leading-snug text-[color:var(--foreground)]">
                      {n.title}
                    </span>
                    {n.url && (
                      <ExternalLink className="w-3 h-3 mt-1 shrink-0 opacity-0 group-hover:opacity-60 transition" />
                    )}
                  </div>
                  {n.summary && (
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[color:var(--muted-foreground)]">
                      {n.summary}
                    </p>
                  )}
                  {n.source && (
                    <div className="mt-1.5 text-[10px] uppercase tracking-[0.18em] text-[color:var(--label-muted)]">
                      {n.source}
                    </div>
                  )}
                </Wrapper>
              );
            })}
          </div>
          <p className="mt-5 text-[11px] text-[color:var(--label-muted)]">
            Gathered live · verify before booking
          </p>
        </>
      )}

      {!loading && images.length === 0 && news.length === 0 && (
        <div className="text-[13px] text-[color:var(--muted-foreground)]">
          Nothing surfaced for {destination} yet. Keep refining the trip and this
          will fill in.
        </div>
      )}
    </div>
  );
}

import { useWanderly } from "@/lib/wanderly-store";
import { Sunrise, Sun, Moon, Sparkles } from "lucide-react";

export function Timeline() {
  const days = useWanderly((s) => s.trip.days);
  const headline = useWanderly((s) => s.trip.headline);
  const active = useWanderly((s) => s.activeDay);
  const setActive = useWanderly((s) => s.setActiveDay);
  const updating = useWanderly((s) => s.updatingTrip);

  return (
    <div className="h-full flex flex-col">
      <div className="px-5 pt-4 pb-3 border-b border-white/[0.05]">
        <div className="text-[10px] uppercase tracking-[0.22em] text-[color:var(--label-muted)]">
          Itinerary
        </div>
        <div className="mt-1 text-[13px] text-[color:var(--foreground)] font-display leading-tight">
          {headline || "Your journey, unfolding."}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6 scrollbar-thin">
        {days.length === 0 && !updating && (
          <div className="text-[13px] text-[color:var(--muted-foreground)] leading-relaxed">
            Tell Wanderly the vibe of your trip. The plan builds here — day by day,
            city by city — as you talk.
          </div>
        )}

        {updating && days.length === 0 && (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-2">
                <div className="skeleton-shimmer h-3 w-24 rounded" />
                <div className="skeleton-shimmer h-2 w-full rounded" />
                <div className="skeleton-shimmer h-2 w-4/5 rounded" />
              </div>
            ))}
          </div>
        )}

        {days.map((d, i) => {
          const isActive = active === d.day;
          return (
            <button
              key={i}
              onClick={() => setActive(isActive ? null : d.day)}
              className={`w-full text-left group anim-rise`}
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="flex items-baseline gap-3 mb-2">
                <span
                  className={`font-display text-2xl leading-none transition ${
                    isActive
                      ? "text-[color:var(--primary)]"
                      : "text-[color:var(--foreground)]"
                  }`}
                >
                  {String(d.day).padStart(2, "0")}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] text-[color:var(--foreground)] truncate">
                    {d.title || `Day ${d.day}`}
                  </div>
                  <div className="text-[11px] text-[color:var(--muted-foreground)]">
                    {d.date || ""}
                  </div>
                </div>
              </div>
              <div className="pl-9 space-y-1.5 text-[12.5px] leading-relaxed">
                {d.morning && (
                  <div className="flex gap-2 text-[color:var(--muted-foreground)]">
                    <Sunrise className="w-3 h-3 mt-0.5 shrink-0 opacity-70" />
                    <span>{d.morning}</span>
                  </div>
                )}
                {d.afternoon && (
                  <div className="flex gap-2 text-[color:var(--muted-foreground)]">
                    <Sun className="w-3 h-3 mt-0.5 shrink-0 opacity-70" />
                    <span>{d.afternoon}</span>
                  </div>
                )}
                {d.evening && (
                  <div className="flex gap-2 text-[color:var(--muted-foreground)]">
                    <Moon className="w-3 h-3 mt-0.5 shrink-0 opacity-70" />
                    <span>{d.evening}</span>
                  </div>
                )}
              </div>
            </button>
          );
        })}

        {updating && days.length > 0 && (
          <div className="flex items-center gap-2 text-[11px] text-[color:var(--muted-foreground)]">
            <Sparkles className="w-3 h-3 anim-breathe" />
            Refining plan…
          </div>
        )}
      </div>
    </div>
  );
}

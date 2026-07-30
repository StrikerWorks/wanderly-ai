import { useState } from "react";
import { useWanderly } from "@/lib/wanderly-store";
import { MapPanel } from "./MapPanel";
import { Sunrise, Sun, Moon, Sparkles, Map as MapIcon, CalendarDays, Wallet, Compass } from "lucide-react";
import { DiscoverPanel } from "./DiscoverPanel";

type View = "map" | "itinerary" | "budget" | "discover";

function fmt(n?: number, cur?: string) {
  if (!n) return "—";
  const c = cur || "INR";
  return new Intl.NumberFormat(c === "INR" ? "en-IN" : undefined, {
    style: "currency",
    currency: c,
    maximumFractionDigits: 0,
  }).format(n);
}

export function ContextPanel() {
  const trip = useWanderly((s) => s.trip);
  const updating = useWanderly((s) => s.updatingTrip);
  const active = useWanderly((s) => s.activeDay);
  const setActive = useWanderly((s) => s.setActiveDay);

  const hasPins = trip.pins.length > 0;
  const hasDays = trip.days.length > 0;
  const hasBudget = !!trip.budget?.total;

  const [view, setView] = useState<View>("map");
  // auto-select first meaningful view
  const effective: View = view === "discover" && !trip.destination
    ? "map"
    : view === "budget" && !hasBudget
    ? hasDays ? "itinerary" : "map"
    : view === "itinerary" && !hasDays
      ? "map"
      : view;

  const tabs: Array<{ id: View; label: string; icon: any; enabled: boolean }> = [
    { id: "map", label: "Map", icon: MapIcon, enabled: hasPins },
    { id: "itinerary", label: "Itinerary", icon: CalendarDays, enabled: hasDays },
    { id: "budget", label: "Budget", icon: Wallet, enabled: hasBudget },
    { id: "discover", label: "Discover", icon: Compass, enabled: !!trip.destination },
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-1 px-5 pt-4 pb-2">
        {tabs.map((t) => {
          const isActive = effective === t.id;
          return (
            <button
              key={t.id}
              disabled={!t.enabled}
              onClick={() => setView(t.id)}
              className={`flex items-center gap-1.5 h-7 px-3 rounded-full text-[12px] transition ${
                isActive
                  ? "bg-white/[0.06] text-[color:var(--foreground)]"
                  : "text-[color:var(--muted-foreground)] hover:text-[color:var(--foreground)] disabled:opacity-25 disabled:hover:text-[color:var(--muted-foreground)]"
              }`}
            >
              <t.icon className="w-3.5 h-3.5" strokeWidth={1.7} />
              {t.label}
            </button>
          );
        })}
        {updating && (
          <div className="ml-auto flex items-center gap-1.5 text-[11px] text-[color:var(--muted-foreground)]">
            <Sparkles className="w-3 h-3 anim-breathe" />
            <span>Composing</span>
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 relative">
        <div
          className={`absolute inset-0 transition-opacity duration-500 ${
            effective === "map" ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <MapPanel />
        </div>

        <div
          className={`absolute inset-0 overflow-y-auto scrollbar-thin transition-opacity duration-500 ${
            effective === "itinerary" ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <div className="px-6 pt-2 pb-8">
            {trip.headline && (
              <div className="font-display text-[22px] leading-tight tracking-tight mb-6 max-w-md">
                {trip.headline}
              </div>
            )}
            <div className="space-y-2">
              {trip.days.map((d, i) => {
                const isA = active === d.day;
                return (
                  <button
                    key={i}
                    onClick={() => setActive(isA ? null : d.day)}
                    className={`w-full text-left group anim-rise block p-5 rounded-2xl transition-all duration-500 ${
                      isA ? "bg-white/[0.04] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]" : "hover:bg-white/[0.02]"
                    }`}
                    style={{ animationDelay: `${i * 60}ms` }}
                  >
                    <div className="flex gap-5">
                      <div className="shrink-0 pt-1 w-12 text-right pr-2">
                        <span
                          className={`font-display text-[2.75rem] leading-[0.8] tracking-tighter transition-colors duration-500 ${
                            isA ? "text-[color:var(--primary)]" : "text-white/[0.12] group-hover:text-white/[0.3]"
                          }`}
                        >
                          {String(d.day).padStart(2, "0")}
                        </span>
                      </div>
                      
                      <div className="flex-1 min-w-0 mt-[-3px]">
                        <div className="mb-5">
                          <div className={`text-[16px] font-medium tracking-tight mb-1.5 transition-colors ${
                            isA ? "text-[color:var(--foreground)]" : "text-[color:var(--foreground)]/70 group-hover:text-[color:var(--foreground)]"
                          }`}>
                            {d.title || `Day ${d.day}`}
                          </div>
                          {d.date && (
                            <div className="text-[11px] text-[color:var(--primary)]/60 uppercase tracking-widest font-medium">
                              {d.date}
                            </div>
                          )}
                        </div>

                        <div className="space-y-3.5">
                          {d.morning && (
                            <div className="flex items-start gap-3.5">
                              <Sunrise className={`w-4 h-4 shrink-0 mt-[2px] transition-colors ${isA ? "text-[color:var(--primary)]/70" : "text-[color:var(--muted-foreground)]/50"}`} />
                              <span className="text-[13.5px] text-[color:var(--foreground)]/80 leading-relaxed">{d.morning}</span>
                            </div>
                          )}
                          {d.afternoon && (
                            <div className="flex items-start gap-3.5">
                              <Sun className={`w-4 h-4 shrink-0 mt-[2px] transition-colors ${isA ? "text-[color:var(--primary)]/70" : "text-[color:var(--muted-foreground)]/50"}`} />
                              <span className="text-[13.5px] text-[color:var(--foreground)]/80 leading-relaxed">{d.afternoon}</span>
                            </div>
                          )}
                          {d.evening && (
                            <div className="flex items-start gap-3.5">
                              <Moon className={`w-4 h-4 shrink-0 mt-[2px] transition-colors ${isA ? "text-[color:var(--primary)]/70" : "text-[color:var(--muted-foreground)]/50"}`} />
                              <span className="text-[13.5px] text-[color:var(--foreground)]/80 leading-relaxed">{d.evening}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {hasBudget && (
              <div className="mt-10 pt-6 border-t border-white/[0.05]">
                <div className="text-eyebrow mb-3">Estimated budget</div>
                <div className="flex items-baseline gap-3 mb-4">
                  <div className="font-display text-[28px] leading-none">
                    {fmt(trip.budget?.total, trip.budget?.currency)}
                  </div>
                  <div className="text-[12px] text-[color:var(--muted-foreground)]">
                    total · verify before booking
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-[12.5px]">
                  {(
                    [
                      ["Flights", trip.budget?.flights],
                      ["Hotels", trip.budget?.hotels],
                      ["Food", trip.budget?.food],
                      ["Transport", trip.budget?.transport],
                      ["Activities", trip.budget?.activities],
                      ["Shopping", trip.budget?.shopping],
                      ["Misc", trip.budget?.misc],
                    ] as const
                  ).map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <span className="text-[color:var(--muted-foreground)]">{k}</span>
                      <span className={v ? "" : "opacity-40"}>
                        {fmt(v as number | undefined, trip.budget?.currency)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div
          className={`absolute inset-0 overflow-y-auto scrollbar-thin transition-opacity duration-500 ${
            effective === "budget" ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <div className="px-6 pt-2 pb-8">
            <div className="text-eyebrow mb-3">Estimated budget</div>
            <div className="font-display text-[44px] leading-none tracking-tight mb-2">
              {fmt(trip.budget?.total, trip.budget?.currency)}
            </div>
            <div className="text-[12px] text-[color:var(--muted-foreground)] mb-8">
              Rough total · verify before booking
            </div>
            <div className="space-y-3">
              {(
                [
                  ["Flights", trip.budget?.flights],
                  ["Hotels", trip.budget?.hotels],
                  ["Food", trip.budget?.food],
                  ["Transport", trip.budget?.transport],
                  ["Activities", trip.budget?.activities],
                  ["Shopping", trip.budget?.shopping],
                  ["Misc", trip.budget?.misc],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between text-[13.5px]">
                  <span className="text-[color:var(--muted-foreground)]">{k}</span>
                  <span className={v ? "text-[color:var(--foreground)]" : "opacity-40"}>
                    {fmt(v as number | undefined, trip.budget?.currency)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          className={`absolute inset-0 overflow-y-auto scrollbar-thin transition-opacity duration-500 ${
            effective === "discover" ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <DiscoverPanel />
        </div>
      </div>
    </div>
  );
}

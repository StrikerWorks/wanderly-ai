import { useWanderly } from "@/lib/wanderly-store";

function fmt(n?: number, cur?: string) {
  if (!n) return "—";
  const c = cur || "INR";
  return new Intl.NumberFormat(c === "INR" ? "en-IN" : undefined, {
    style: "currency",
    currency: c,
    maximumFractionDigits: 0,
  }).format(n);
}

export function BudgetWidget() {
  const b = useWanderly((s) => s.trip.budget);
  const cur = b?.currency || "INR";
  const rows: Array<[string, number | undefined]> = [
    ["Flights", b?.flights],
    ["Hotels", b?.hotels],
    ["Food", b?.food],
    ["Transport", b?.transport],
    ["Activities", b?.activities],
    ["Shopping", b?.shopping],
    ["Misc", b?.misc],
  ];
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-md p-4 w-[240px]">
      <div className="flex items-baseline justify-between mb-3">
        <div className="text-[10px] uppercase tracking-[0.22em] text-[color:var(--label-muted)]">
          Budget
        </div>
        <div className="font-display text-lg text-[color:var(--foreground)]">
          {fmt(b?.total, cur)}
        </div>
      </div>
      <div className="space-y-1.5">
        {rows.map(([k, v]) => (
          <div
            key={k}
            className="flex items-center justify-between text-[12px] text-[color:var(--muted-foreground)]"
          >
            <span>{k}</span>
            <span
              className={
                v ? "text-[color:var(--foreground)]" : "opacity-40"
              }
            >
              {fmt(v, cur)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContextStrip() {
  const t = useWanderly((s) => s.trip);
  const items = [
    ["Destination", t.destination || "—"],
    ["Duration", t.duration_days ? `${t.duration_days} days` : "—"],
    ["Travelers", t.travelers ? String(t.travelers) : "—"],
    ["Season", t.season || "—"],
    ["Weather", t.weather || "—"],
    ["Visa", t.visa || "—"],
    ["Currency", t.currency || "—"],
    ["Language", t.language || "—"],
    ["Timezone", t.timezone || "—"],
  ];
  return (
    <div className="border-t border-white/[0.05] px-6 py-3 flex items-center gap-6 overflow-x-auto text-[12px] scrollbar-thin">
      {items.map(([k, v]) => (
        <div key={k} className="flex flex-col shrink-0">
          <span className="text-[10px] uppercase tracking-[0.2em] text-[color:var(--label-muted)]">
            {k}
          </span>
          <span className="text-[color:var(--foreground)] whitespace-nowrap">
            {v}
          </span>
        </div>
      ))}
    </div>
  );
}

const DOCK = [
  "Flights",
  "Hotels",
  "Packing",
  "Visa",
  "Export",
  "Share",
  "Invite",
];

export function Dock() {
  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20">
      <div className="flex items-center gap-1 px-2 py-1.5 rounded-full border border-white/[0.08] bg-black/60 backdrop-blur-xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9)]">
        {DOCK.map((d) => (
          <button
            key={d}
            className="px-3 py-1.5 rounded-full text-[12px] text-[color:var(--muted-foreground)] hover:text-[color:var(--foreground)] hover:bg-white/[0.05] transition"
          >
            {d}
          </button>
        ))}
      </div>
    </div>
  );
}

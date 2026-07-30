import { useEffect, useState } from "react";
import {
  Plane,
  Hotel,
  Package,
  FileCheck,
  Wallet,
  CalendarDays,
  Plus,
  Search,
  Newspaper,
} from "lucide-react";
import { useWanderly } from "@/lib/wanderly-store";

type Cmd = {
  label: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  prompt?: string;
  action?: "new";
};

const COMMANDS: Cmd[] = [
  { label: "New trip", icon: Plus, hint: "Start fresh", action: "new" },
  {
    label: "Find flights",
    icon: Plane,
    prompt: "Suggest the smartest flight routing and rough fares for this trip.",
  },
  {
    label: "Where to stay",
    icon: Hotel,
    prompt: "Recommend where to stay each night, with a sense of the neighbourhoods.",
  },
  {
    label: "Packing list",
    icon: Package,
    prompt: "What should I pack for this trip, given the season?",
  },
  {
    label: "Visa & entry",
    icon: FileCheck,
    prompt: "Walk me through visa and entry requirements for this trip.",
  },
  {
    label: "Make it cheaper",
    icon: Wallet,
    prompt: "Trim the budget by about 25% without losing the soul of the trip.",
  },
  {
    label: "Add a day",
    icon: CalendarDays,
    prompt: "Add one more day and tell me what it should hold.",
  },
  {
    label: "What's happening there",
    icon: Newspaper,
    prompt: "What's happening at the destination right now — events, weather, anything to know?",
  },
];

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const reset = useWanderly((s) => s.reset);
  const queuePrompt = useWanderly((s) => s.queuePrompt);

  useEffect(() => {
    if (!open) setQ("");
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const run = (c: Cmd) => {
    if (c.action === "new") reset();
    else if (c.prompt) queuePrompt(c.prompt);
    onClose();
  };

  const filtered = COMMANDS.filter((c) =>
    c.label.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[16vh] px-4 bg-black/50 backdrop-blur-md"
      onClick={onClose}
      style={{ animation: "fadeIn 200ms ease-out" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] rounded-2xl bg-[#111214]/95 backdrop-blur-xl shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] border border-white/[0.06] overflow-hidden"
        style={{ animation: "riseIn 300ms cubic-bezier(0.16,1,0.3,1) both" }}
      >
        <div className="flex items-center gap-3 px-4 h-14 border-b border-white/[0.05]">
          <Search className="w-4 h-4 text-[color:var(--muted-foreground)]" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && filtered[0]) run(filtered[0]);
            }}
            placeholder="Search commands, trips, places…"
            className="flex-1 bg-transparent outline-none text-[14px] placeholder:text-[color:var(--label-muted)]"
          />
          <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] border border-white/[0.06] text-[color:var(--muted-foreground)]">
            esc
          </kbd>
        </div>
        <div className="max-h-[360px] overflow-y-auto py-2 scrollbar-thin">
          {filtered.length === 0 && (
            <div className="px-4 py-6 text-[13px] text-[color:var(--muted-foreground)]">
              Nothing matches. Try a different word.
            </div>
          )}
          {filtered.map((c) => (
            <button
              key={c.label}
              onClick={() => run(c)}
              className="w-full flex items-center gap-3 px-4 h-10 text-left text-[13px] text-[color:var(--foreground)] hover:bg-white/[0.04] transition"
            >
              <c.icon className="w-4 h-4 text-[color:var(--muted-foreground)]" />
              <span>{c.label}</span>
              {c.hint && (
                <span className="ml-auto text-[11px] text-[color:var(--label-muted)]">
                  {c.hint}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes riseIn { from { opacity: 0; transform: translateY(12px) scale(0.98) } to { opacity: 1; transform: translateY(0) scale(1) } }
      `}</style>
    </div>
  );
}

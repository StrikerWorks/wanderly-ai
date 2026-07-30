import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Home, Map as MapIcon, Plus } from "lucide-react";
import { useWanderly } from "@/lib/wanderly-store";

export function AppSidebar() {
  const [expanded, setExpanded] = useState(false);
  const reset = useWanderly((s) => s.reset);
  const streaming = useWanderly((s) => s.streaming);

  const row =
    "flex items-center gap-3 h-10 px-3 rounded-lg text-[13px] text-left transition overflow-hidden";
  const idle =
    "text-[color:var(--muted-foreground)] hover:text-[color:var(--foreground)] hover:bg-white/[0.03]";
  const label = `whitespace-nowrap transition-opacity duration-300 ${
    expanded ? "opacity-100" : "opacity-0"
  }`;

  return (
    <aside
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      className="shrink-0 flex flex-col justify-between py-4 px-2 transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
      style={{ width: expanded ? 190 : 64 }}
    >
      <nav className="flex flex-col gap-0.5">
        <Link to="/" title="Home" className={`${row} ${idle}`}>
          <Home className="w-4 h-4 shrink-0" strokeWidth={1.6} />
          <span className={label}>Home</span>
        </Link>

        <div
          title="Trip"
          className={`${row} bg-white/[0.04] text-[color:var(--foreground)]`}
        >
          <MapIcon className="w-4 h-4 shrink-0" strokeWidth={1.6} />
          <span className={label}>Trip</span>
        </div>
      </nav>

      <button
        title="New trip"
        disabled={streaming}
        onClick={reset}
        className={`${row} ${idle} disabled:opacity-30`}
      >
        <Plus className="w-4 h-4 shrink-0" strokeWidth={1.6} />
        <span className={label}>New trip</span>
      </button>
    </aside>
  );
}

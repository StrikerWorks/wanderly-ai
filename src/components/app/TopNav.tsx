import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useWanderly } from "@/lib/wanderly-store";

export function TopNav({ onOpenPalette }: { onOpenPalette: () => void }) {
  const destination = useWanderly((s) => s.trip.destination);
  return (
    <header className="h-[56px] flex items-center justify-between px-4 md:px-5 relative z-30">
      <div className="flex items-center gap-4 md:gap-6">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--primary)]" />
          <span className="font-display text-[14px] tracking-tight">Wanderly</span>
        </Link>
        {destination && (
          <div className="text-[12.5px] text-[color:var(--muted-foreground)] truncate max-w-[120px] sm:max-w-[200px] md:max-w-[320px]">
            {destination}
          </div>
        )}
      </div>
      <div className="flex items-center gap-1 md:gap-2 shrink-0">
        <button
          onClick={() => useWanderly.getState().reset()}
          className="md:hidden flex items-center justify-center w-8 h-8 rounded-full text-[color:var(--muted-foreground)] hover:text-[color:var(--foreground)] hover:bg-white/[0.03] transition"
          aria-label="New Trip"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          onClick={onOpenPalette}
          className="flex items-center gap-2 px-3 h-8 rounded-full text-[12px] text-[color:var(--muted-foreground)] hover:text-[color:var(--foreground)] hover:bg-white/[0.03] transition"
        >
          <span className="hidden sm:inline">Search or run a command</span>
          <span className="sm:hidden">Search</span>
          <kbd className="hidden sm:inline-block text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] border border-white/[0.06]">
            ⌘K
          </kbd>
        </button>
      </div>
    </header>
  );
}

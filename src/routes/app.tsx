import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { TopNav } from "@/components/app/TopNav";
import { AppSidebar } from "@/components/app/AppSidebar";
import { Workspace } from "@/components/app/Workspace";
import { ContextPanel } from "@/components/app/ContextPanel";
import { CommandPalette } from "@/components/app/CommandPalette";
import { useWanderly } from "@/lib/wanderly-store";

export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [
      { title: "Wanderly - Plan your journey" },
      {
        name: "description",
        content:
          "Describe the trip you imagine. Wanderly quietly composes an itinerary, map, and budget around you.",
      },
      { property: "og:title", content: "Wanderly - Plan your journey" },
      {
        property: "og:description",
        content:
          "An AI-first travel workspace. Talk to Wanderly; watch your trip build itself.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AppPage,
});

function AppPage() {
  const trip = useWanderly((s) => s.trip);
  const messages = useWanderly((s) => s.messages);
  const streaming = useWanderly((s) => s.streaming);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Context panel reveals only when the plan has something to show
  const hasContext =
    trip.pins.length > 0 || trip.days.length > 0 || !!trip.budget?.total;
  const conversationStarted = messages.length > 0 || streaming;
  const showContext = hasContext;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[color:var(--background)] text-[color:var(--foreground)] relative">
      {/* Dynamic Background Layer */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden grain z-0">
        <div 
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[140vw] h-[140vh] opacity-[0.025] anim-aurora"
          style={{
            background: "conic-gradient(from 90deg at 50% 50%, transparent 0%, rgba(143,207,194,1) 25%, transparent 50%, rgba(245,245,244,1) 75%, transparent 100%)",
            filter: "blur(120px)"
          }}
        />
        <div 
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage: "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage: "radial-gradient(ellipse at center, black 20%, transparent 80%)"
          }}
        />
      </div>

      <div className="relative z-10 flex flex-col h-full w-full">
        <TopNav onOpenPalette={() => setPaletteOpen(true)} />
        <div className="flex-1 flex flex-col md:flex-row min-h-0">
          <div className="hidden md:flex">
            <AppSidebar />
          </div>

        {/* Workspace — grows when alone, shrinks when context appears */}
        <section
          className={`min-w-0 flex flex-col min-h-0 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            showContext ? "basis-[55%] md:basis-[62%]" : "basis-full"
          }`}
          style={{ flexGrow: 1 }}
        >
          <Workspace centered={!conversationStarted} />
        </section>

        {/* Context panel — slides in when there's something meaningful */}
        <section
          className={`min-h-0 flex flex-col overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] border-t md:border-t-0 border-white/[0.05] ${
            showContext
              ? "basis-[45%] md:basis-[38%] opacity-100 translate-y-0 md:translate-x-0"
              : "basis-0 opacity-0 translate-y-8 md:translate-y-0 md:translate-x-8"
          }`}
          style={{ flexGrow: 0 }}
        >
          {showContext && <ContextPanel />}
        </section>
      </div>
      </div>
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
      />
    </div>
  );
}

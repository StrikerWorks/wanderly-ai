import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import earthHero from "@/assets/earth-hero.jpg";
import mapDark from "@/assets/map-dark.jpg";
import earthNight from "@/assets/earth-night.jpg";
import colSummer from "@/assets/collection-summer.jpg";
import colWinter from "@/assets/collection-winter.jpg";
import colSakura from "@/assets/collection-sakura.jpg";
import colAurora from "@/assets/collection-aurora.jpg";
import plan1 from "@/assets/plan-1-flight.jpg";
import plan2 from "@/assets/plan-2-stay.jpg";
import plan3 from "@/assets/plan-3-moment.jpg";
import plan4 from "@/assets/plan-4-meal.jpg";
import plan5 from "@/assets/plan-5-guide.jpg";
import plan6 from "@/assets/plan-6-ryokan.jpg";

const SITE_URL = "https://wanderly-cinematic-journeys.lovable.app";
const OG_IMAGE =
  "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/21d511f5-e4aa-44cf-bc67-255908088978/id-preview-1bb6395f--dd39b079-93f3-4fe5-b79a-9048c5279734.lovable.app-1784664916753.png";
const PAGE_TITLE = "Wanderly - AI Travel Planner for Cinematic Journeys";
const PAGE_DESCRIPTION =
  "Wanderly is an AI travel companion that turns a feeling into a fully-planned journey. Discover destinations, build itineraries, and travel with intention.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: PAGE_TITLE },
      { name: "description", content: PAGE_DESCRIPTION },
      { name: "keywords", content: "AI travel planner, trip planning, itinerary generator, travel inspiration, personalized travel, cinematic travel, destination discovery" },
      { name: "author", content: "Wanderly" },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: PAGE_TITLE },
      { property: "og:description", content: PAGE_DESCRIPTION },
      { property: "og:url", content: SITE_URL },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Wanderly" },
      { property: "og:image", content: OG_IMAGE },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: PAGE_TITLE },
      { name: "twitter:description", content: PAGE_DESCRIPTION },
      { name: "twitter:image", content: OG_IMAGE },
    ],
    links: [{ rel: "canonical", href: SITE_URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Wanderly",
          url: SITE_URL,
          description: PAGE_DESCRIPTION,
        }),
      },
    ],
  }),
  component: Landing,
});

/* ------------------------------------------------------------------ */
/*  Scroll-reveal hook                                                */
/* ------------------------------------------------------------------ */
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && el.classList.add("reveal-in"),
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

function useScrollY() {
  const [y, setY] = useState(0);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setY(window.scrollY));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return y;
}

/* ------------------------------------------------------------------ */
/*  NAV                                                               */
/* ------------------------------------------------------------------ */
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const links = [
    { label: "Discover", href: "#discover" },
    { label: "Plan", href: "#plan" },
  ];
  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 pt-3 md:pt-4">
      <div
        className={`w-full max-w-5xl transition-all duration-500 ease-out rounded-full border ${
          scrolled
            ? "border-white/[0.08] bg-background/60 backdrop-blur-xl shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_10px_40px_-20px_rgba(0,0,0,0.6)]"
            : "border-transparent bg-transparent"
        }`}
      >
        <div className="flex items-center justify-between pl-5 pr-2 md:pl-6 md:pr-3 h-12 md:h-13">
          <a href="#top" className="flex items-center gap-2 shrink-0" aria-label="Wanderly home">
            <span className="dot" />
            <span className="font-display text-[15px] md:text-[16px] tracking-tight text-foreground">
              Wanderly
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="px-3.5 py-1.5 text-[13px] text-muted-foreground hover:text-foreground rounded-full transition-colors duration-300"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <Link
              to="/app"
              className="inline-flex items-center gap-1.5 h-8 md:h-9 px-3.5 md:px-4 rounded-full bg-foreground text-background text-[12.5px] md:text-[13px] font-medium transition-transform duration-500 hover:scale-[1.02]"
            >
              Start planning
              <span aria-hidden className="text-[14px] leading-none">→</span>
            </Link>
            <button
              type="button"
              aria-label="Menu"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="md:hidden ml-1 h-8 w-8 grid place-items-center rounded-full border border-white/10 text-foreground/80"
            >
              <span className="relative block w-3.5 h-2.5">
                <span
                  className={`absolute left-0 right-0 h-px bg-current transition-transform ${
                    open ? "top-1/2 rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute left-0 right-0 h-px bg-current transition-transform ${
                    open ? "top-1/2 -rotate-45" : "bottom-0"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        <div
          className={`md:hidden overflow-hidden transition-[max-height,opacity] duration-500 ease-out ${
            open ? "max-h-80 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <nav className="flex flex-col px-5 pb-4 pt-1 gap-1">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className="py-2 text-[15px] text-foreground/85 border-b border-white/[0.05]"
              >
                {l.label}
              </a>
            ))}
            <Link
              to="/app"
              onClick={() => setOpen(false)}
              className="py-2 text-[15px] text-foreground/85"
            >
              Start planning
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  HERO                                                              */
/* ------------------------------------------------------------------ */
const PROMPTS = [
  "I want snow.",
  "I have ₹80,000.",
  "Weekend escape.",
  "Surprise me.",
  "Cherry blossoms.",
  "Beach vacation.",
  "Solo adventure.",
  "Northern Lights.",
  "I need a break.",
];

function Starfield() {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    type Star = { x: number; y: number; z: number; r: number; tw: number };
    let stars: Star[] = [];
    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.floor((w * h) / 6000);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        z: Math.random() * 0.9 + 0.1,
        r: Math.random() * 1.2 + 0.2,
        tw: Math.random() * Math.PI * 2,
      }));
    };
    resize();
    window.addEventListener("resize", resize);
    let t = 0;
    const loop = () => {
      t += 0.008;
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const a = 0.35 + 0.65 * Math.abs(Math.sin(s.tw + t * (0.6 + s.z)));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * s.z, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(230,240,255,${a * s.z})`;
        ctx.fill();
        s.x += 0.02 * s.z;
        if (s.x > w) s.x = 0;
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full" />;
}

function Hero() {
  const y = useScrollY();
  const [i, setI] = useState(0);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % PROMPTS.length), 2600);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const el = heroRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      setMouse({ x: nx, y: ny });
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  const scale = 1 + Math.min(y / 900, 1.4);
  const opacity = Math.max(1 - y / 700, 0);
  const textShift = Math.min(y / 6, 80);
  const px = mouse.x * 30;
  const py = mouse.y * 30;

  return (
    <section id="top" className="relative h-[130vh] w-full">
      <div ref={heroRef} className="sticky top-0 h-screen w-full overflow-hidden grain bg-background">
        {/* Starfield */}
        <div className="absolute inset-0 opacity-70">
          <Starfield />
        </div>

        {/* Subtle atmosphere wash */}
        <div
          className="absolute left-1/2 top-1/2 w-[140vmin] h-[140vmin] rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(143,207,194,0.05) 0%, transparent 55%)",
            filter: "blur(40px)",
          }}
        />

        {/* Orbit rings — very faint */}
        <div
          className="absolute left-1/2 top-1/2 pointer-events-none anim-orbit-ccw"
          style={{ width: "130vmin", height: "130vmin" }}
        >
          <div className="absolute inset-0 rounded-full border border-white/[0.03]" />
          <div className="absolute inset-[10%] rounded-full border border-white/[0.025]" />
        </div>

        {/* Globe */}
        <div
          className="absolute inset-0 flex items-center justify-center will-change-transform"
          style={{
            transform: `scale(${scale}) translate3d(${px * 0.4}px, ${py * 0.4}px, 0)`,
            transition: "transform 0.6s cubic-bezier(0.16,1,0.3,1)",
          }}
        >
          <img
            src={earthHero}
            alt=""
            width={1920}
            height={1920}
            className="anim-spin-slow max-w-none w-[110vmin] h-[110vmin] object-cover rounded-full"
            style={{
              filter: "brightness(0.95) contrast(1.05) saturate(0.9)",
            }}
          />
          {/* Realistic blue rim lighting */}
          <div
            className="absolute w-[110vmin] h-[110vmin] rounded-full pointer-events-none"
            style={{
              boxShadow:
                "inset 8px 0 40px rgba(120,170,210,0.18), inset -6px 0 30px rgba(0,0,0,0.55)",
            }}
          />
          {/* Thin atmospheric ring */}
          <div
            className="absolute w-[112vmin] h-[112vmin] rounded-full pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, transparent 49.2%, rgba(140,180,220,0.14) 50%, transparent 51.5%)",
            }}
          />
        </div>

        {/* Grid overlay — 3% */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
            backgroundSize: "88px 88px",
            maskImage:
              "radial-gradient(ellipse at center, black 20%, transparent 75%)",
          }}
        />

        {/* Vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 35%, var(--background) 90%)",
          }}
        />

        {/* Floating destination cards */}
        <div className="absolute inset-0 pointer-events-none hidden md:block" style={{ opacity }}>
          {[
            { img: colSakura, label: "Kyoto", meta: "Cherry blossom", pos: "left-[5%] top-[22%]", rot: -7, depth: 1.1, delay: "0.7s" },
            { img: colAurora, label: "Tromsø", meta: "Northern lights", pos: "right-[6%] top-[18%]", rot: 6, depth: 0.8, delay: "0.85s" },
            { img: colSummer, label: "Amalfi", meta: "Slow summer", pos: "left-[8%] bottom-[16%]", rot: 5, depth: 1.35, delay: "1s" },
            { img: colWinter, label: "Zermatt", meta: "Alpine quiet", pos: "right-[4%] bottom-[20%]", rot: -5, depth: 0.95, delay: "1.15s" },
          ].map((c) => (
            <figure
              key={c.label}
              className={`absolute ${c.pos} w-[142px] lg:w-[168px] anim-rise anim-float`}
              style={{
                animationDelay: c.delay,
                transform: `translate3d(${px * c.depth}px, ${py * c.depth}px, 0) rotate(${c.rot}deg)`,
                transition: "transform 0.8s cubic-bezier(0.16,1,0.3,1)",
              }}
            >
              <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] backdrop-blur-sm shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]">
                <img
                  src={c.img}
                  alt={`${c.label} — ${c.meta}`}
                  loading="lazy"
                  className="w-full aspect-3/4 object-cover opacity-70"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-transparent" />
                <figcaption className="absolute left-3 right-3 bottom-2.5">
                  <div className="text-[12px] leading-tight text-foreground">{c.label}</div>
                  <div className="text-[10px] mt-0.5 text-muted-foreground">{c.meta}</div>
                </figcaption>
              </div>
            </figure>
          ))}
        </div>

        {/* Content */}
        <div
          className="relative z-10 h-full flex flex-col items-center justify-center px-6 text-center"
          style={{
            opacity,
            transform: `translate3d(${-px * 0.25}px, ${-textShift - py * 0.25}px, 0)`,
          }}
        >
          <div className="text-eyebrow mb-8 flex items-center gap-3 anim-rise" style={{ animationDelay: "0.1s" }}>
            <span className="dot" />
            <span>Wanderly · An AI travel companion</span>
          </div>

          <h1
            className="font-display text-5xl md:text-[6.4vw] leading-[1.05] md:leading-[0.98] tracking-[-0.04em] max-w-[16ch] anim-rise text-foreground"
            style={{ animationDelay: "0.25s", fontWeight: 600 }}
          >
            Every journey starts
            <br />
            with a <span className="text-primary">feeling.</span>
          </h1>

          <p className="mt-8 text-muted-foreground max-w-md text-base md:text-lg anim-rise" style={{ animationDelay: "0.4s" }}>
            Tell us where you want to go. We'll build the rest.
          </p>

          {/* Intelligent search */}
          <div className="mt-10 w-full max-w-xl anim-rise" style={{ animationDelay: "0.55s" }}>
            <Link
              to="/app"
              aria-label="Start planning your trip"
              className="group flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-2xl px-4 py-3 hover:border-white/20 hover:bg-white/[0.05] transition-all"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                className="text-foreground/40 shrink-0"
              >
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.5" />
                <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <div className="relative flex-1 text-left overflow-hidden h-5">
                {PROMPTS.map((p, idx) => (
                  <span
                    key={p}
                    className="absolute inset-0 flex items-center text-foreground/60 text-sm font-normal transition-all duration-700"
                    style={{
                      transform: `translateY(${(idx - i) * 100}%)`,
                      opacity: idx === i ? 1 : 0,
                    }}
                  >
                    {p}
                  </span>
                ))}
              </div>
              <kbd className="hidden sm:inline-flex items-center rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[0.65rem] font-mono text-foreground/45">
                ⌘K
              </kbd>
            </Link>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/app" className="btn-primary w-full sm:w-auto text-center justify-center">
                Begin Journey
                <span aria-hidden>→</span>
              </Link>
              <a href="#discover" className="btn-ghost w-full sm:w-auto text-center justify-center">
                Explore Destinations
              </a>
            </div>
          </div>
        </div>

        {/* Minimal scroll cue */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-eyebrow flex items-center gap-3 anim-float">
          <span className="h-8 w-px bg-foreground/20" />
          <span>Scroll</span>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  DISCOVER                                                          */
/* ------------------------------------------------------------------ */
const COLLECTIONS = [
  {
    num: "01",
    tag: "Summer",
    title: "Summer Escapes",
    place: "Aegean Coast, Greece",
    coords: "36.3932° N   25.4615° E",
    temp: "28°C",
    season: "June — August",
    tint: "rgba(255, 168, 90, 0.18)",
    img: colSummer,
  },
  {
    num: "02",
    tag: "Winter",
    title: "Winter Wonderland",
    place: "Hokkaido, Japan",
    coords: "43.0642° N   141.3469° E",
    temp: "-6°C",
    season: "January — February",
    tint: "rgba(120, 180, 235, 0.22)",
    img: colWinter,
  },
  {
    num: "03",
    tag: "Bloom",
    title: "Cherry Blossom",
    place: "Kyoto, Japan",
    coords: "35.0116° N   135.7681° E",
    temp: "14°C",
    season: "Late March",
    tint: "rgba(240, 170, 210, 0.20)",
    img: colSakura,
  },
  {
    num: "04",
    tag: "Aurora",
    title: "Northern Lights",
    place: "Tromsø, Norway",
    coords: "69.6492° N   18.9553° E",
    temp: "-9°C",
    season: "November — March",
    tint: "rgba(60, 220, 170, 0.22)",
    img: colAurora,
  },
];

function Discover() {
  return (
    <section id="discover" className="relative">
      {/* Map intro */}
      <div className="relative h-[110vh]">
        <div className="sticky top-0 h-screen overflow-hidden">
          <img
            src={mapDark}
            alt=""
            width={1920}
            height={1280}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-70 anim-drift"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, var(--background) 0%, transparent 30%, transparent 70%, var(--background) 100%)",
            }}
          />
          {[
            ["22%", "38%"],
            ["48%", "34%"],
            ["66%", "42%"],
            ["78%", "48%"],
            ["30%", "58%"],
            ["58%", "56%"],
          ].map(([l, t], i) => (
            <span
              key={i}
              className="absolute h-[3px] w-[3px] rounded-full anim-breathe"
              style={{
                left: l,
                top: t,
                background: "rgba(245,245,244,0.85)",
                boxShadow: "0 0 8px rgba(143,207,194,0.35)",
                animationDelay: `${i * 0.6}s`,
              }}
            />
          ))}

          <div className="relative z-10 h-full flex flex-col justify-center px-6 md:px-16 max-w-6xl">
            <RevealBlock>
              <div className="text-eyebrow mb-6">02 — Discover</div>
              <h2 className="font-display text-5xl md:text-8xl leading-[1] md:leading-[0.95] max-w-[14ch]">
                Where should <br />
                <span className="text-primary">your story</span> begin?
              </h2>
              <p className="mt-8 text-muted-foreground max-w-md">
                Not filters. Not lists. A quiet atlas of seasons, moods, and
                thresholds — curated for the way you feel today.
              </p>
            </RevealBlock>
          </div>
        </div>
      </div>

      {/* Cinematic sticky-stacked collection scenes */}
      <div className="relative">
        {COLLECTIONS.map((c, i) => (
          <CollectionScene key={c.title} c={c} index={i} total={COLLECTIONS.length} />
        ))}
      </div>
    </section>
  );
}

function RevealBlock({ children }: { children: React.ReactNode }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className="reveal">
      {children}
    </div>
  );
}

function CollectionScene({
  c,
  index,
  total,
}: {
  c: (typeof COLLECTIONS)[number];
  index: number;
  total: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [t, setT] = useState(0); // 0..1 progress through the sticky window

  useEffect(() => {
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const p = Math.max(0, Math.min(1, -r.top / Math.max(1, total)));
      setT(p);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Cinematic reveal: image starts as a narrow slit, expands to full bleed,
  // then compresses again at the end so the next scene can enter.
  const easeIn = t < 0.5 ? t / 0.5 : 1;
  const easeOut = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
  const clipY = 50 - 50 * Math.min(easeIn, easeOut); // % from center
  const clipX = 25 - 25 * Math.min(easeIn, easeOut);
  const imgScale = 1.15 - 0.15 * easeIn;
  const imgY = (t - 0.5) * 60;
  const titleShift = 40 - 40 * Math.min(1, t * 3);
  const titleOpacity = Math.min(1, t * 4);
  const metaOpacity = Math.max(0, Math.min(1, (t - 0.15) * 4));
  const ghostShift = (t - 0.5) * -120;

  return (
    <div ref={ref} className="relative" style={{ height: "220vh" }}>
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-background">
        {/* Massive ghost numeral */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center select-none"
          style={{ transform: `translateY(${ghostShift}px)` }}
        >
          <span
            className="font-display leading-none"
            style={{
              fontSize: "min(70vh, 62vw)",
              fontWeight: 800,
              letterSpacing: "-0.05em",
              color: "transparent",
              WebkitTextStroke: "1px color-mix(in oklab, var(--foreground) 12%, transparent)",
            }}
          >
            {c.num}
          </span>
        </div>

        {/* Image window with clip-path reveal */}
        <div
          className="absolute inset-0"
          style={{
            clipPath: `inset(${clipY}% ${clipX}% ${clipY}% ${clipX}% round 4px)`,
            transition: "clip-path 0.1s linear",
          }}
        >
          <img
            src={c.img}
            alt={c.place}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
            style={{
              transform: `translateY(${imgY}px) scale(${imgScale})`,
              transition: "transform 0.1s linear",
            }}
          />
          {/* Tint + gradient */}
          <div
            className="absolute inset-0 mix-blend-soft-light"
            style={{ background: c.tint }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.1) 35%, rgba(0,0,0,0.15) 65%, rgba(0,0,0,0.75) 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(0,0,0,0.45) 0%, transparent 30%, transparent 70%, rgba(0,0,0,0.45) 100%)",
            }}
          />
        </div>

        {/* Top-left metadata */}
        <div
          className="absolute top-24 left-6 md:left-12 z-20 flex items-center gap-3 text-eyebrow"
          style={{ opacity: metaOpacity, transform: `translateY(${(1 - metaOpacity) * 12}px)` }}
        >
          <span className="dot" />
          <span>{c.tag}</span>
          <span className="text-foreground/40">·</span>
          <span>
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
        </div>

        {/* Top-right coords */}
        <div
          className="absolute top-36 md:top-24 left-6 md:left-auto right-auto md:right-12 z-20 text-left md:text-right text-eyebrow"
          style={{ opacity: metaOpacity }}
        >
          <div>{c.coords}</div>
          <div className="mt-1 text-foreground/50">{c.temp} · {c.season}</div>
        </div>

        {/* Vertical side label */}
        <div
          aria-hidden
          className="absolute left-6 top-1/2 -translate-y-1/2 z-20 hidden md:flex text-eyebrow"
          style={{
            writingMode: "vertical-rl",
            transform: "translateY(-50%) rotate(180deg)",
            opacity: metaOpacity * 0.7,
          }}
        >
          Wanderly · Field Notes · {c.num}
        </div>

        {/* Center title */}
        <div className="relative z-10 h-full flex items-end pb-24 md:pb-32 px-6 md:px-16">
          <div
            className="max-w-4xl"
            style={{
              transform: `translateY(${titleShift}px)`,
              opacity: titleOpacity,
              transition: "transform 0.3s ease-out, opacity 0.3s ease-out",
            }}
          >
            <div className="py-2">
              <h3
                className="font-display leading-[0.95] text-5xl md:text-[9.5rem]"
                style={{ fontWeight: 800, letterSpacing: "-0.045em" }}
              >
                {c.title}
              </h3>
            </div>
            <div className="mt-6 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              <div className="text-lg md:text-xl text-foreground/70">{c.place}</div>
              <Link to="/app" className="btn-primary self-start md:self-auto">
                Plan this trip
                <span aria-hidden>→</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Marquee ticker at bottom */}
        <div
          className="absolute bottom-6 left-0 right-0 z-10 overflow-hidden mask-fade-sides pointer-events-none"
          style={{ opacity: metaOpacity * 0.55 }}
        >
          <div
            className="flex gap-16 whitespace-nowrap text-eyebrow"
            style={{
              transform: `translateX(${-((t + index * 0.25) % 1) * 50}%)`,
              width: "max-content",
            }}
          >
            {Array.from({ length: 8 }).map((_, k) => (
              <span key={k} className="flex items-center gap-6">
                <span>{c.place}</span>
                <span className="text-foreground/30">◆</span>
                <span>{c.coords}</span>
                <span className="text-foreground/30">◆</span>
                <span>{c.season}</span>
                <span className="text-foreground/30">◆</span>
              </span>
            ))}
          </div>
        </div>

        {/* Progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-foreground/5 z-30">
          <div
            className="h-full bg-primary"
            style={{ width: `${t * 100}%`, transition: "width 0.1s linear" }}
          />
        </div>
      </div>
    </div>
  );
}


/* ------------------------------------------------------------------ */
/*  PLAN                                                              */
/* ------------------------------------------------------------------ */
const ITINERARY = [
  { time: "Day 01", title: "Arrival · Kyoto", detail: "ANA NH006 · 14:20 · Haneda → KIX", cost: 42000, tag: "flight", img: plan1 },
  { time: "Day 01", title: "The Ritz-Carlton", detail: "Nakagyō Ward · Deluxe Balcony", cost: 78000, tag: "stay", img: plan2 },
  { time: "Day 02", title: "Fushimi Inari at dawn", detail: "6:12 sunrise · 2.3 km loop", cost: 0, tag: "moment", img: plan3 },
  { time: "Day 02", title: "Kaiseki at Kikunoi", detail: "8-course tasting · reserved", cost: 24000, tag: "meal", img: plan4 },
  { time: "Day 03", title: "Arashiyama bamboo grove", detail: "Private guide · 3 hrs", cost: 12400, tag: "guide", img: plan5 },
  { time: "Day 03", title: "Ryokan Gion Hatanaka", detail: "Traditional onsen stay", cost: 142000, tag: "stay", img: plan6 },
];

const PLAN_PROMPT = "compose a slow, cinematic 6-night Kyoto trip for two, arriving late March for sakura — temples at dawn, kaiseki nights, no rush.";

const STREAM_TOKENS = [
  '→ resolving "sakura window" · late March · 92% bloom',
  '↳ ANA NH006 · Haneda 14:20 → KIX 16:05',
  '{ traveler: "couple", pace: "slow", mood: "reverent" }',
  '⌁ matching · onsen · ryokan · gion district',
  '✓ reserved · kikunoi · 8-course · 19:30',
  '~ weather · 14°C · petals falling · light rain',
  '∆ budget delta · -₹21,600 · under target',
  '→ dawn route · fushimi inari · 6:12 sunrise',
  '✓ visa · eVisa · 3 min · approved',
  '⌁ composing morning · matcha · kōdō · silence',
];

function useTypewriter(text: string, active: boolean, speed = 28) {
  const [out, setOut] = useState("");
  useEffect(() => {
    if (!active) return;
    setOut("");
    let i = 0;
    const id = setInterval(() => {
      i++;
      setOut(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [active, text, speed]);
  return out;
}

function useInView<T extends HTMLElement>(threshold = 0.3) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, inView };
}

function Plan() {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const ref = useRef<HTMLDivElement | null>(null);
  const { ref: inViewRef, inView } = useInView<HTMLDivElement>(0.2);

  useEffect(() => {
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const p = Math.max(0, Math.min(1, -r.top / total));
      setProgress(p);
      setStep(Math.floor(p * ITINERARY.length));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const typed = useTypewriter(PLAN_PROMPT, inView, 22);
  const composing = step < ITINERARY.length;
  const runningTotal = ITINERARY.slice(0, step + 1).reduce((a, b) => a + b.cost, 0);
  const totalTarget = ITINERARY.reduce((a, b) => a + b.cost, 0);
  const percentDone = Math.min(100, Math.round(((step + 1) / ITINERARY.length) * 100));

  return (
    <section id="plan" ref={ref} className="relative" style={{ height: "300vh" }}>
      <div ref={inViewRef} className="sticky top-0 h-screen w-full overflow-hidden bg-background">
        {/* Ambient scroll-tracking spotlight */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 transition-opacity duration-700"
          style={{
            background: `radial-gradient(600px circle at ${20 + progress * 60}% ${30 + progress * 30}%, color-mix(in oklab, var(--primary) 22%, transparent), transparent 60%)`,
            filter: "blur(20px)",
            opacity: 0.7,
          }}
        />

        {/* Grid overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
            backgroundSize: "88px 88px",
          }}
        />

        {/* Vertical streaming code rail — far right edge */}
        <div className="hidden lg:block absolute right-0 top-0 bottom-0 w-40 border-l border-border/60 z-30 overflow-hidden bg-background/40 backdrop-blur-sm">
          <div className="text-eyebrow text-[0.55rem] text-center pt-4 pb-2 text-foreground/50">
            wanderly.log
          </div>
          <div className="relative h-full mask-fade-b">
            {STREAM_TOKENS.map((t, i) => (
              <div
                key={i}
                className="absolute left-0 right-0 px-3 text-[0.62rem] font-mono text-foreground/60 leading-relaxed"
                style={{
                  top: "20%",
                  animation: `stream-up ${16 + (i % 4)}s linear ${i * 1.6}s infinite`,
                }}
              >
                <span className="text-primary/70">{String(i).padStart(2, "0")}</span>{" "}
                {t}
              </div>
            ))}
          </div>
        </div>

        <div className="absolute inset-0 grid md:grid-cols-2 lg:pr-40">
          {/* ============ LEFT — prompt + spec sheet ============ */}
          <div className="relative flex flex-col justify-center px-6 md:px-16 py-16 border-r border-border">
            <div className="text-eyebrow mb-6 flex items-center gap-3">
              <span className="dot anim-breathe" />
              <span>03 — Plan</span>
              <span className="text-foreground/30">·</span>
              <span className="text-foreground/50">{percentDone}% composed</span>
            </div>
            <h2 className="font-display text-5xl md:text-7xl leading-[1] md:leading-[0.95] max-w-[12ch]">
                Watch it <span className="text-primary">build itself.</span>
            </h2>

            {/* Cinematic preview frame — crossfades to active step */}
            <div className="mt-10 max-w-md">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border bg-card/40">
                {ITINERARY.map((it, i) => {
                  const activeImg = Math.min(step, ITINERARY.length - 1);
                  const isActive = i === activeImg;
                  return (
                    <img
                      key={i}
                      src={it.img}
                      alt=""
                      width={1024}
                      height={768}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-opacity duration-[1200ms] ease-out"
                      style={{
                        opacity: isActive ? 1 : 0,
                        transform: `scale(${isActive ? 1.02 : 1.08})`,
                        transition: "opacity 1.2s ease-out, transform 6s ease-out",
                      }}
                    />
                  );
                })}
                {/* vignette + grain */}
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/10 to-transparent pointer-events-none" />
                <div className="absolute inset-0 ring-1 ring-inset ring-white/5 pointer-events-none" />

                {/* HUD overlays */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[0.55rem] uppercase tracking-[0.24em] text-white/70 font-mono pointer-events-none">
                  <span className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary anim-breathe" />
                    Rendering scene {String(Math.min(step + 1, ITINERARY.length)).padStart(2, "0")} / {String(ITINERARY.length).padStart(2, "0")}
                  </span>
                  <span className="text-white/50">35.0116° N · 135.7681° E</span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between pointer-events-none">
                  <div>
                    <div className="text-[0.55rem] uppercase tracking-[0.24em] text-white/60 font-mono">
                      {ITINERARY[Math.min(step, ITINERARY.length - 1)].time} · {ITINERARY[Math.min(step, ITINERARY.length - 1)].tag}
                    </div>
                    <div className="font-display text-base md:text-lg text-white leading-tight mt-0.5">
                      {ITINERARY[Math.min(step, ITINERARY.length - 1)].title}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {ITINERARY.map((_, i) => (
                      <span
                        key={i}
                        className={`h-[2px] w-4 transition-colors duration-500 ${
                          i <= step ? "bg-primary" : "bg-white/20"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Typewriter prompt */}
            <div className="mt-8 max-w-md">
              <div className="text-eyebrow text-foreground/40 mb-2">You whisper</div>
              <div className="rounded-md border border-border bg-card/40 backdrop-blur-sm px-4 py-3 font-mono text-sm text-foreground/85 leading-relaxed min-h-[5.5rem]">
                <span className="text-primary">&gt;</span> {typed}
                <span className="anim-caret inline-block w-[2px] h-4 bg-primary align-middle ml-0.5" />
              </div>
            </div>

            {/* Spec sheet with fill bars */}
            <div className="mt-8 space-y-3 max-w-md">
              {[
                { k: "Destination", v: "Kyoto, Japan", pct: 100 },
                { k: "Travelers", v: "2 · Couple", pct: 100 },
                { k: "Duration", v: "6 nights", pct: 100 },
                { k: "Month", v: "Late March · Sakura", pct: 92 },
                { k: "Budget", v: "₹ 3,20,000", pct: 93 },
                { k: "Interests", v: "Temples · Cuisine · Slow", pct: 100 },
              ].map((r, idx) => (
                <div key={r.k} className="group">
                  <div className="flex items-center justify-between pb-2">
                    <span className="text-[0.7rem] uppercase tracking-[0.24em] text-muted-foreground">
                      {r.k}
                    </span>
                    <span className="text-sm text-foreground/90 tabular-nums">
                      {r.v}
                    </span>
                  </div>
                  <div className="h-px bg-border relative overflow-hidden">
                    <div
                      className="absolute left-0 top-0 h-full bg-primary transition-all duration-1000"
                      style={{
                        width: inView ? `${r.pct}%` : "0%",
                        transitionDelay: `${idx * 90 + 200}ms`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ============ RIGHT — live composing itinerary ============ */}
          <div className="relative flex flex-col justify-center px-6 md:px-14 py-16">
            {/* Header row: waveform + status */}
            <div className="absolute top-16 left-6 md:left-14 right-6 md:right-14 flex items-center justify-between text-eyebrow z-10">
              <div className="flex items-center gap-3">
                <span className="dot anim-breathe" />
                <span>{composing ? "Wanderly is composing" : "Composition complete"}</span>
              </div>
              {/* Live waveform */}
              <div className="flex items-end gap-[3px] h-4">
                {Array.from({ length: 14 }).map((_, k) => (
                  <span
                    key={k}
                    className="w-[2px] bg-primary anim-wave origin-bottom"
                    style={{
                      animationDelay: `${k * 0.08}s`,
                      animationDuration: `${0.7 + (k % 3) * 0.12}s`,
                      opacity: composing ? 1 : 0.25,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Timeline with drawing SVG line */}
            <div className="relative mt-10">
              <svg
                aria-hidden
                className="absolute left-[7px] top-2 h-full w-px overflow-visible pointer-events-none"
                preserveAspectRatio="none"
              >
                <line
                  x1="0" y1="0" x2="0" y2="100%"
                  stroke="color-mix(in oklab, var(--foreground) 12%, transparent)"
                  strokeWidth="1"
                />
                <line
                  x1="0" y1="0" x2="0" y2={`${((step + 1) / ITINERARY.length) * 100}%`}
                  stroke="var(--primary)"
                  strokeWidth="1.5"
                  style={{
                    filter: "none",
                    transition: "all 0.8s cubic-bezier(0.16,1,0.3,1)",
                  }}
                />
              </svg>

              <ul className="space-y-6">
                {ITINERARY.map((it, i) => {
                  const active = i <= step;
                  const isCurrent = i === step && composing;
                  return (
                    <li
                      key={i}
                      className="relative pl-8"
                      style={{
                        opacity: active ? 1 : 0.35,
                        transform: active ? "translateY(0)" : "translateY(8px)",
                        transition: "opacity 0.6s, transform 0.6s",
                      }}
                    >
                      {/* Node */}
                      <span
                        className={`absolute left-0 top-2 w-3 h-3 rounded-full border transition-all duration-500 ${
                          active
                            ? "bg-primary border-primary"
                            : "border-white/15 bg-background"
                        }`}
                      >
                        {isCurrent && (
                          <span className="absolute -inset-1 rounded-full border border-primary/40 anim-breathe" />
                        )}
                      </span>

                      <div className="flex items-start gap-4">
                        <div className="flex-1 min-w-0">
                          {/* Tag chip */}
                          <div className="flex items-center gap-3 mb-1">
                            <span className="text-eyebrow text-[0.6rem]">{it.time}</span>
                            <span className="text-[0.55rem] uppercase tracking-[0.22em] text-primary/70 border border-primary/25 rounded-full px-2 py-[1px]">
                              {it.tag}
                            </span>
                          </div>

                          {/* Title */}
                          {active ? (
                            <div
                              key={`t-${i}-${active}`}
                              className="font-display text-2xl md:text-[1.9rem] leading-tight anim-swipe"
                            >
                              {it.title}
                            </div>
                          ) : (
                            <div className="h-7 md:h-8 w-2/3 rounded-sm skeleton-shimmer" />
                          )}

                          {/* Detail */}
                          {active ? (
                            <div
                              className="text-sm text-muted-foreground mt-1 anim-swipe"
                              style={{ animationDelay: "0.15s" }}
                            >
                              {it.detail}
                              {it.cost > 0 && (
                                <span className="ml-2 text-foreground/50 tabular-nums">
                                  · ₹ {it.cost.toLocaleString("en-IN")}
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="h-4 w-1/2 mt-2 rounded-sm skeleton-shimmer opacity-70" />
                          )}
                        </div>

                        {/* Thumbnail */}
                        <div className="relative shrink-0 w-24 h-16 md:w-32 md:h-20 rounded-md overflow-hidden border border-border bg-card/40">
                          {active ? (
                            <>
                              <img
                                src={it.img}
                                alt=""
                                width={320}
                                height={200}
                                loading="lazy"
                                className="absolute inset-0 h-full w-full object-cover anim-swipe"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                              {isCurrent && (
                                <div className="absolute inset-0 ring-1 ring-inset ring-primary/60" />
                              )}
                            </>
                          ) : (
                            <div className="absolute inset-0 skeleton-shimmer opacity-60" />
                          )}
                        </div>
                      </div>

                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Live summary cards with count-up */}
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { k: "Weather", v: "14° · Petals falling", accent: false },
                { k: "Visa", v: "eVisa · 3 min", accent: false },
                {
                  k: "Running Total",
                  v: `₹ ${runningTotal.toLocaleString("en-IN")}`,
                  accent: true,
                  sub: `of ₹ ${totalTarget.toLocaleString("en-IN")}`,
                },
              ].map((r) => (
                <div
                  key={r.k}
                  className={`relative rounded-md border p-4 backdrop-blur-sm overflow-hidden transition-colors ${
                    r.accent
                      ? "border-primary/40 bg-primary/[0.06]"
                      : "border-border bg-card/30"
                  }`}
                >
                  {r.accent && (
                    <div
                      className="absolute inset-x-0 top-0 h-px"
                      style={{
                        background:
                          "linear-gradient(90deg, transparent, var(--primary), transparent)",
                      }}
                    />
                  )}
                  <div className="text-eyebrow mb-2">{r.k}</div>
                  <div className="font-display text-lg tabular-nums">{r.v}</div>
                  {r.sub && (
                    <div className="text-[0.65rem] text-foreground/40 mt-1 tabular-nums">
                      {r.sub}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-foreground/5 z-40">
          <div
            className="h-full bg-primary"
            style={{
              width: `${progress * 100}%`,
              boxShadow: "none",
              transition: "width 0.15s linear",
            }}
          />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  ENDING                                                            */
/* ------------------------------------------------------------------ */
const ROTATING_WORDS = [
  "next story",
  "next sunrise",
  "next silence",
  "next horizon",
];

function Ending() {
  const { ref, inView } = useInView<HTMLDivElement>(0.15);
  const [wordIdx, setWordIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setWordIdx((n) => (n + 1) % ROTATING_WORDS.length), 2400);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative h-[140vh]">
      <div ref={ref} className="sticky top-0 h-screen overflow-hidden bg-background">
        {/* Earth image */}
        <img
          src={earthNight}
          alt=""
          width={1920}
          height={1280}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover anim-drift opacity-75"
        />

        {/* Subtle white city lights */}
        <div className="absolute inset-0 pointer-events-none">
          {[
            [18, 42, 0.9],
            [34, 36, 1.2],
            [52, 48, 0.8],
            [71, 44, 1.0],
            [84, 58, 0.7],
            [28, 62, 0.9],
            [66, 68, 0.8],
          ].map(([x, y, s], i) => (
            <span
              key={i}
              className="absolute rounded-full anim-glow-pulse"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: `${3 * s}px`,
                height: `${3 * s}px`,
                background: "rgba(245,245,244,0.9)",
                boxShadow:
                  "0 0 10px rgba(245,245,244,0.5), 0 0 22px rgba(143,207,194,0.18)",
                animationDelay: `${i * 0.6}s`,
              }}
            />
          ))}
        </div>

        {/* Flight-path arcs */}
        <svg
          aria-hidden
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 1600 900"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="endPath" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0" />
              <stop offset="45%" stopColor="var(--primary)" stopOpacity="0.85" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {inView && (
            <>
              <path
                d="M 120 720 Q 500 220 900 340 T 1500 200"
                fill="none"
                stroke="url(#endPath)"
                strokeWidth="1.5"
                strokeDasharray="1200"
                className="anim-path-draw"
                style={{ opacity: 0.7 }}
              />
              <path
                d="M 200 820 Q 700 520 1100 640 T 1520 520"
                fill="none"
                stroke="url(#endPath)"
                strokeWidth="1"
                strokeDasharray="1200"
                className="anim-path-draw"
                style={{ animationDelay: "0.7s", opacity: 0.5 }}
              />
            </>
          )}
        </svg>

        {/* Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 60%, transparent 20%, var(--background) 85%)",
          }}
        />

        {/* Central content */}
        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6">
          <div className="text-eyebrow mb-8 anim-rise" style={{ animationDelay: "0.1s" }}>
            04 — Departure
          </div>

          <h2 className="font-display text-5xl md:text-[5.8vw] leading-[1.05] max-w-[20ch] anim-rise" style={{ animationDelay: "0.25s" }}>
            Somewhere in the world,
            <br />
            your <span className="text-primary">{ROTATING_WORDS[wordIdx]}</span> is waiting.
          </h2>

          <div className="mt-12 flex flex-col items-center gap-6 anim-rise" style={{ animationDelay: "0.55s" }}>
            <Link to="/app" className="btn-primary">
              Begin Your Journey
              <span aria-hidden>→</span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-md">
              No signup. No endless tabs. Just tell Wanderly how you feel.
            </p>
          </div>
        </div>

        {/* Bottom signature */}
        <div className="absolute bottom-8 left-0 right-0 z-20 flex items-center justify-center gap-3 text-eyebrow text-foreground/30 pointer-events-none">
          <span className="dot" />
          <span>Wanderly · Every journey starts with a feeling</span>
        </div>
      </div>
    </section>
  );
}



/* ------------------------------------------------------------------ */
function Landing() {
  return (
    <main className="relative bg-background text-foreground">
      <Nav />
      <Hero />
      <Discover />
      <Plan />
      <Ending />
    </main>
  );
}

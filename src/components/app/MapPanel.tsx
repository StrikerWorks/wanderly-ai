import { useEffect, useRef } from "react";
import { useWanderly } from "@/lib/wanderly-store";
import type { Pin, PinType } from "@/lib/wanderly-types";
import { MapPin } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const COLORS: Record<PinType, string> = {
  hotel: "#8FCFC2",
  restaurant: "#E8B96A",
  landmark: "#F5F5F4",
  activity: "#8FCFC2",
  airport: "#A3A6AA",
  transport: "#6D7278",
};

function getSvgPin(color: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 22 22'><circle cx='11' cy='11' r='4' fill='${color}'/><circle cx='11' cy='11' r='9' fill='${color}' fill-opacity='0.14'/><circle cx='11' cy='11' r='6' fill='none' stroke='${color}' stroke-opacity='0.5'/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function MapPanel() {
  const trip = useWanderly((s) => s.trip);
  const activeDay = useWanderly((s) => s.activeDay);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const polyRef = useRef<L.Polyline | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: trip.center ? [trip.center.lat, trip.center.lng] : [20, 0],
      zoom: trip.center ? 6 : 2,
      zoomControl: true,
      attributionControl: false,
    });

    // Dark theme tiles
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update markers and polylines
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];
    if (polyRef.current) {
      polyRef.current.remove();
      polyRef.current = null;
    }

    const visible: Pin[] = trip.pins.filter(
      (p) => activeDay == null || p.day == null || p.day === activeDay,
    );

    visible.forEach((p) => {
      const icon = L.icon({
        iconUrl: getSvgPin(COLORS[p.type] ?? "#8FCFC2"),
        iconSize: [22, 22],
        iconAnchor: [11, 11],
        popupAnchor: [0, -11]
      });

      const marker = L.marker([p.lat, p.lng], { icon }).addTo(map);
      marker.bindPopup(
        `<div style="font-family:Geist,system-ui;color:#08090B;font-size:12px;padding:2px 4px">
          <strong>${p.name}</strong><br/>
          <span style="opacity:0.7;text-transform:capitalize">${p.type}${p.day ? " · Day " + p.day : ""}</span>
        </div>`
      );
      markersRef.current.push(marker);
    });

    if (visible.length > 1) {
      polyRef.current = L.polyline(visible.map(p => [p.lat, p.lng]), {
        color: "#8FCFC2",
        weight: 1.5,
        opacity: 0.5,
      }).addTo(map);
    }

    if (visible.length > 0) {
      const bounds = L.latLngBounds(visible.map(p => [p.lat, p.lng]));
      map.fitBounds(bounds, { padding: [40, 40] });
    } else if (trip.center) {
      map.setView([trip.center.lat, trip.center.lng], 6);
    }
  }, [trip.pins, trip.center, activeDay]);

  return (
    <div className="relative h-full w-full bg-[#08090B]">
      <div ref={containerRef} className="absolute inset-0 z-0" style={{ isolation: "isolate" }} />
      {trip.pins.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-[500] bg-background/20 backdrop-blur-[1px]">
          <div className="text-center text-[color:var(--muted-foreground)] text-[13px] max-w-xs">
            <div className="text-[10px] uppercase tracking-[0.22em] text-[color:var(--label-muted)] mb-2">
              Map
            </div>
            Describe a journey and destinations will appear here.
          </div>
        </div>
      )}
    </div>
  );
}

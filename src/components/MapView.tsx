import React, { useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { useQuery } from "@apollo/client";
import { GET_PARKS } from "../graphql/queries";
import type { Skatepark, TrafficLevel } from "../types";
import { boundsFromLatLng } from "../utils/geo";
import { PopupCard } from "./PopupCard";

const ISRAEL_BOUNDS: L.LatLngBoundsExpression = [
  [29.45, 34.25],
  [33.35, 35.9],
];

function FitIsraelOnLoad() {
  const map = useMap();
  React.useEffect(() => {
    map.whenReady(() => {
      map.invalidateSize();
      requestAnimationFrame(() => map.fitBounds(ISRAEL_BOUNDS, { padding: [40, 40], maxZoom: 9 }));
    });
  }, [map]);
  return null;
}

function ResetOnSignal({ signal }: { signal: number }) {
  const map = useMap();
  React.useEffect(() => {
    map.invalidateSize();
    requestAnimationFrame(() => map.fitBounds(ISRAEL_BOUNDS, { padding: [40, 40], maxZoom: 9 }));
  }, [signal, map]);
  return null;
}

function InvalidateOnChange({ deps }: { deps: React.DependencyList }) {
  const map = useMap();
  React.useEffect(() => {
    map.invalidateSize();
    const id = setTimeout(() => map.invalidateSize(), 0);
    return () => clearTimeout(id);
  }, deps);
  React.useEffect(() => {
    const onResize = () => map.invalidateSize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [map]);
  return null;
}

const colorForTraffic = (t: TrafficLevel | undefined) =>
  t === "high" ? "#ef4444" : t === "medium" ? "#f59e0b" : "#10b981";

const markerIcon = (rating = 4, traffic: TrafficLevel | undefined = "low"): L.Icon => {
  const dot = colorForTraffic(traffic);
  const svg = encodeURIComponent(`
    <svg xmlns='http://www.w3.org/2000/svg' width='44' height='44' viewBox='0 0 44 44'>
      <defs><filter id='s' x='-50%' y='-50%' width='200%' height='200%'>
        <feDropShadow dx='0' dy='1' stdDeviation='1' flood-color='rgba(0,0,0,0.25)'/></filter>
      </defs>
      <g filter='url(#s)'>
        <circle cx='22' cy='22' r='18' fill='white' stroke='#e5e7eb' stroke-width='2'/>
        <text x='22' y='26' font-size='12' text-anchor='middle' font-family='Inter, system-ui, sans-serif' fill='#111827'>★ ${rating.toFixed(1)}</text>
        <circle cx='34' cy='30' r='6' fill='${dot}' stroke='white' stroke-width='2'/>
      </g>
    </svg>`);
  return L.icon({ iconUrl: `data:image/svg+xml,${svg}`, iconSize: [44, 44], iconAnchor: [22, 22] });
};

type Props = {
  onSelect: (id: string) => void;
  query?: string;
  filters?: { minRating?: number | null; traffic?: Array<TrafficLevel> };
  resetKey?: number;
  panelOpen?: boolean;
  onCountChange?: (n: number) => void;
};

export const MapView: React.FC<Props> = ({
  onSelect,
  query = "",
  filters,
  resetKey = 0,
  panelOpen = false,
  onCountChange,
}) => {
  const { data } = useQuery<{ skateparks: Skatepark[] }>(GET_PARKS, { fetchPolicy: "cache-and-network" });

  const parks = useMemo(() => {
    const raw = data?.skateparks ?? [];

    const decorated = raw.map((p) => {
    const ratings = p.comments?.map(c => c.rating).filter(n => typeof n === "number") ?? [];
    const avg = ratings.length ? ratings.reduce((a,b)=>a+b,0) / ratings.length : 4.0;
    return {
        ...p,
        ui_rating: Math.round(avg * 10) / 10,
        ui_reviewsCount: ratings.length,
        ui_traffic: (["low","medium","high"] as const)[Math.abs(p._id?.charCodeAt(0) ?? 0) % 3],
    };
});

    
    const q = query.trim().toLowerCase();
    const byQuery = q
      ? decorated.filter((p) => (`${p.name} ${p.address ?? ""}`).toLowerCase().includes(q))
      : decorated;

    const byFilters = byQuery.filter((p) => {
      const okRating = filters?.minRating ? (p.ui_rating ?? 0) >= filters.minRating : true;
      const okTraffic =
        filters?.traffic && filters.traffic.length ? filters.traffic.includes(p.ui_traffic as TrafficLevel) : true;
      return okRating && okTraffic;
    });

    onCountChange?.(byFilters.length);
    return byFilters;
  }, [data, query, filters, onCountChange]);

  const FitToResults = () => {
    const map = useMap();
    React.useEffect(() => {
      if (!parks.length) return;
      const b = boundsFromLatLng(parks.map((p) => p.location));
      if (!b) return;
      requestAnimationFrame(() => map.fitBounds(b, { padding: [60, 60], maxZoom: 11 }));
    }, [parks]);
    return null;
  };

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={[31.8, 34.9]}
        zoom={8}
        minZoom={7}
        maxZoom={22}
        zoomSnap={0.25}
        maxBounds={ISRAEL_BOUNDS}
        maxBoundsViscosity={1.0}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
        <FitIsraelOnLoad />
        <ResetOnSignal signal={resetKey} />
        <InvalidateOnChange deps={[resetKey, panelOpen]} />
        <FitToResults />

        {parks.map((p) => {
          const pos: L.LatLngExpression = [p.location.lat, p.location.lng];
          return (
            <Marker
              key={p._id}
              position={[p.location.lat, p.location.lng]}
             icon={markerIcon(p.ui_rating, p.ui_traffic)}
            eventHandlers={{ click: () => onSelect(p._id) }}
        >
            <Popup>
             <PopupCard
               name={p.name}
               address={p.address}
               rating={p.ui_rating}
               reviews={p.ui_reviewsCount}
              traffic={p.ui_traffic}
              onOpen={() => onSelect(p._id)}   
             />
            </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

import React, { useEffect, useState } from "react";

export type FiltersState = {
  minRating?: number | null;
  traffic?: Array<"low" | "medium" | "high">;
  distanceKm?: number | null;
  features?: string[];
};

const FEATURES = [
  "Bowl",
  "Vert Ramp",
  "Lighting",
  "Stairs",
  "Mini Ramp",
  "Beginner Rails",
  "Street Course",
  "Beginner Area",
  "Rails",
  "Manual Pads",
  "Fun Box",
];

export const FiltersModal: React.FC<{
  open: boolean;
  initial?: FiltersState;
  onClose: () => void;
  onApply: (f: FiltersState) => void;
}> = ({ open, initial, onClose, onApply }) => {
  const [minRating, setMinRating] = useState<number | null>(initial?.minRating ?? null);
  const [traffic, setTraffic] = useState<Array<"low" | "medium" | "high">>(initial?.traffic ?? []);
  const [distanceKm, setDistanceKm] = useState<number | null>(initial?.distanceKm ?? null);
  const [features, setFeatures] = useState<string[]>(initial?.features ?? []);

  useEffect(() => {
    if (!open) return;
    setMinRating(initial?.minRating ?? null);
    setTraffic(initial?.traffic ?? []);
    setDistanceKm(initial?.distanceKm ?? null);
    setFeatures(initial?.features ?? []);
  }, [open]);

  const toggleTraffic = (t: "low" | "medium" | "high") =>
    setTraffic((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));

  const toggleFeature = (f: string) =>
    setFeatures((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]));

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40">
      <div className="w-[640px] max-w-[95vw] rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <div className="font-semibold">Filter Skate Parks</div>
          <button className="text-gray-600" onClick={onClose}>✕</button>
        </div>

        <div className="p-5 space-y-6">
          <div>
            <div className="text-sm font-medium mb-1">Minimum Rating</div>
            <select
              value={minRating ?? ""}
              onChange={(e) => setMinRating(e.target.value ? Number(e.target.value) : null)}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            >
              <option value="">Any rating</option>
              <option value="4.5">4.5+</option>
              <option value="4.0">4.0+</option>
              <option value="3.5">3.5+</option>
              <option value="3.0">3.0+</option>
            </select>
          </div>

          <div>
            <div className="text-sm font-medium mb-1">Distance from Your Location</div>
            <select
              value={distanceKm ?? ""}
              onChange={(e) => setDistanceKm(e.target.value ? Number(e.target.value) : null)}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            >
              <option value="">Any distance</option>
              <option value="5">Within 5 km</option>
              <option value="10">Within 10 km</option>
              <option value="25">Within 25 km</option>
              <option value="50">Within 50 km</option>
            </select>
          </div>

          <div>
            <div className="text-sm font-medium mb-2">Traffic Level</div>
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={traffic.includes("low")} onChange={() => toggleTraffic("low")} />
                <span className="text-emerald-600">Low Traffic</span>
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={traffic.includes("medium")} onChange={() => toggleTraffic("medium")} />
                <span className="text-amber-600">Medium Traffic</span>
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={traffic.includes("high")} onChange={() => toggleTraffic("high")} />
                <span className="text-red-600">High Traffic</span>
              </label>
            </div>
          </div>

          <div>
            <div className="text-sm font-medium mb-2">Park Features</div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3">
              {FEATURES.map((f) => (
                <label key={f} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={features.includes(f)} onChange={() => toggleFeature(f)} />
                  {f}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-t">
          <button
            className="text-sm text-gray-600 hover:text-black"
            onClick={() => {
              setMinRating(null); setTraffic([]); setDistanceKm(null); setFeatures([]);
            }}
          >
            Clear All
          </button>
          <button
            className="rounded-lg bg-black text-white text-sm px-4 py-2"
            onClick={() => onApply({ minRating, traffic, distanceKm, features })}
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
};

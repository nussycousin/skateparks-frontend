import React from "react";

type Props = {
  name: string;
  address?: string | null;
  rating?: number | null;
  reviews: number;
  traffic?: "low" | "medium" | "high";
  onOpen?: () => void;            // ← new
};

export const PopupCard: React.FC<Props> = ({ name, address, rating, reviews, traffic, onOpen }) => {
  const r = typeof rating === "number" && rating > 0 ? rating : 4.0;
  const tr = traffic ?? (reviews > 80 ? "high" : reviews > 40 ? "medium" : "low");
  const color = tr === "high" ? "text-red-500" : tr === "medium" ? "text-amber-500" : "text-emerald-500";

  return (
    <button
      type="button"
      onClick={onOpen}
      className="rounded-xl bg-slate-900 text-white p-3 shadow-lg min-w-[240px] text-left focus:outline-none focus:ring-2 focus:ring-white/40"
    >
      <div className="font-semibold">{name}</div>
      <div className="text-xs text-slate-300">{address ?? "—"}</div>
      <div className="mt-2 flex items-center gap-2">
        <div className="text-yellow-400">★ {r.toFixed(1)}</div>
        <div className="text-xs text-slate-300">({reviews} reviews)</div>
      </div>
      <div className={`text-sm mt-1 ${color}`}>Traffic {tr[0].toUpperCase() + tr.slice(1)}</div>
      <div className="mt-2 text-xs underline text-slate-300">Open details</div>
    </button>
  );
};

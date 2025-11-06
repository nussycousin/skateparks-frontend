import React from "react";

export const Stars: React.FC<{ value?: number; size?: "sm"|"md"; className?: string }> = ({ value = 0, size="sm", className="" }) => {
  const full = Math.round(value * 2) / 2; 
  const n = 5;
  const px = size === "md" ? "text-base" : "text-xs";
  return (
    <div className={`inline-flex items-center gap-0.5 ${px} ${className}`}>
      {Array.from({ length: n }).map((_, i) => (
        <span key={i} className={i < full ? "text-yellow-500" : "text-gray-300"}>★</span>
      ))}
      <span className="ml-1 text-[0.75em] text-gray-600">{value?.toFixed(1)}</span>
    </div>
  );
};

import React from "react";

export const SearchBar: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => (
  <div className="flex items-center gap-2 rounded-xl border bg-white/95 backdrop-blur px-3 py-1.5">
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Search parks or locations…"
      className="outline-none text-sm w-64 placeholder:text-gray-400 bg-transparent"
    />
    {value && (
      <button className="text-xs text-gray-500 hover:text-black" onClick={() => onChange("")}>
        Clear
      </button>
    )}
  </div>
);

import React, { useState, useEffect } from "react";
import { ApolloProvider } from "@apollo/client";
import { apollo } from "../apollo/client";
import { MapView } from "../components/MapView";
import { ParkPanel } from "../components/ParkPanel";
import { AddParkModal } from "../components/AddParkModal";
import { SearchBar } from "../components/SearchBar";
import { FiltersModal, FiltersState } from "../components/FiltersModal";
import { EnterPage } from "../components/EnterPage";

export default function App() {
  // App state
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const [query, setQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState<FiltersState>({});
  const [visibleCount, setVisibleCount] = useState<number>(0);
  const [user, setUser] = useState<{ userId: string; username: string } | null>(null);

  // Load user from localStorage on mount
  useEffect(() => {
    const savedId = localStorage.getItem("userId");
    const savedName = localStorage.getItem("username");
    if (savedId && savedName) {
      setUser({ userId: savedId, username: savedName });
    }
  }, []);

  // Refresh map
  const refresh = () => setRefreshKey((k) => k + 1);

  // If no user, show entry page
  if (!user) {
    return (
      <ApolloProvider client={apollo}>
        <EnterPage
          onUserCreated={(userId, username) => {
            setUser({ userId, username });
          }}
        />
      </ApolloProvider>
    );
  }

  // Main app after user has entered
  return (
    <ApolloProvider client={apollo}>
      <div className="relative h-screen w-screen overflow-hidden">
        {/* Map */}
        <div className="absolute inset-0 z-0">
          <MapView
            key={refreshKey}
            resetKey={resetKey}
            panelOpen={Boolean(selectedId)}
            onSelect={(id) => setSelectedId(id)}
            query={query}
            filters={filters}
            onCountChange={setVisibleCount}
          />
        </div>

        {/* Top bar */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30">
          <div className="flex items-center gap-3 rounded-2xl bg-white/90 backdrop-blur px-4 py-2 shadow-lg">
            <div className="text-lg font-semibold tracking-tight">🛹 Skating Israel</div>
            <SearchBar value={query} onChange={setQuery} />
            <span className="text-xs text-gray-600">Showing {visibleCount}</span>
            <button
              className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50"
              onClick={() => setResetKey((k) => k + 1)}
            >
              Reset View
            </button>
            <button
              className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50"
              onClick={() => setFiltersOpen(true)}
            >
              Filters
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="fixed left-3 bottom-3 z-30 bg-white/90 rounded-lg shadow p-2 text-sm">
          <div className="font-medium mb-1">Legend</div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-xs">
              <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
              Low traffic
            </span>
            <span className="inline-flex items-center gap-1 text-xs">
              <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
              Medium
            </span>
            <span className="inline-flex items-center gap-1 text-xs">
              <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
              High
            </span>
          </div>
        </div>

        {/* Add Park Modal */}
        <AddParkModal onAdded={refresh} />

        {/* Park Panel */}
        {selectedId && (
          <ParkPanel
            key={selectedId}
            id={selectedId}
            onClose={() => setSelectedId(null)}
          />
        )}

        {/* Filters */}
        <FiltersModal
          open={filtersOpen}
          initial={filters}
          onClose={() => setFiltersOpen(false)}
          onApply={(f) => {
            setFilters(f);
            setFiltersOpen(false);
          }}
        />
      </div>
    </ApolloProvider>
  );
}

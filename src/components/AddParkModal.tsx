import React, { useState } from "react";
import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { useMutation } from "@apollo/client";
import { ADD_PARK } from "../graphql/mutations";
import type { Location } from "../types";

const plusIcon = (): L.Icon => {
  const svg = encodeURIComponent(`
    <svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'>
      <circle cx='20' cy='20' r='18' fill='white' stroke='#111827' stroke-width='2'/>
      <text x='20' y='25' font-size='16' text-anchor='middle' font-family='Inter, system-ui, sans-serif' fill='#111827'>+</text>
    </svg>`);
  return L.icon({ iconUrl: `data:image/svg+xml,${svg}`, iconSize: [40, 40], iconAnchor: [20, 20] });
};

export const AddParkModal: React.FC<{ onAdded: () => void }> = ({ onAdded }) => {
  const [add] = useMutation(ADD_PARK);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [picked, setPicked] = useState<Location | null>(null);

  const PickPoint: React.FC = () => {
    useMapEvents({
      click(e) {
        setPicked({ lat: e.latlng.lat, lng: e.latlng.lng });
      },
    });
    return picked ? <Marker position={[picked.lat, picked.lng] as L.LatLngExpression} icon={plusIcon()} /> : null;
  };

  const center: L.LatLngExpression = [31.8, 34.9];

  const submit = async () => {
    if (!name || !picked) return;
    await add({
      variables: {
        name,
        lat: picked.lat,
        lng: picked.lng,
        address: address || null,
        imageUrl: imageUrl || null,
      },
    });
    setOpen(false);
    setName(""); setAddress(""); setImageUrl(""); setPicked(null);
    onAdded();
  };

  return (
    <>
      {!open && (
        <button
          className="fixed right-4 bottom-4 rounded-full h-12 px-5 shadow-lg bg-black text-white hover:bg-gray-900"
          onClick={() => setOpen(true)}
        >
          + Add Park
        </button>
      )}
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-[820px] max-w-[95vw] overflow-hidden">
            <div className="p-3 border-b flex items-center justify-between">
              <div className="font-semibold">Add New Park</div>
              <button className="text-gray-600" onClick={() => setOpen(false)}>✕</button>
            </div>
            <div className="grid grid-cols-2 gap-0">
              <div className="p-3 space-y-2">
                <label className="block text-sm">Name</label>
                <input className="w-full border rounded-lg px-2 py-2" value={name} onChange={(e) => setName(e.target.value)} />
                <label className="block text-sm mt-2">Address</label>
                <input className="w-full border rounded-lg px-2 py-2" value={address} onChange={(e) => setAddress(e.target.value)} />
                <label className="block text-sm mt-2">Image URL</label>
                <input className="w-full border rounded-lg px-2 py-2" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
                <div className="pt-3 flex gap-2">
                  <button className="border rounded-lg px-3 py-2 bg-black text-white hover:bg-gray-900" onClick={submit} disabled={!name || !picked}>
                    Save
                  </button>
                  <button className="border rounded-lg px-3 py-2 hover:bg-gray-50" onClick={() => setOpen(false)}>
                    Cancel
                  </button>
                </div>
                <div className="text-xs text-gray-500 pt-2">Tip: click on the map (right) to set coordinates.</div>
              </div>
              <div className="border-l relative">
                <MapContainer center={center} zoom={8} className="h-[380px] w-full">
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
                  <PickPoint />
                </MapContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

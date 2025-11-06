import L from "leaflet";

export function boundsFromLatLng(list: Array<{ lat: number; lng: number }>): L.LatLngBounds | null {
  if (!list.length) return null;
  const b = L.latLngBounds(list.map((p) => L.latLng(p.lat, p.lng)));
  return b;
}

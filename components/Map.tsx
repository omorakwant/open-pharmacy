"use client";

import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import type { PharmacyDoc } from "./PharmacyCard";

/** Pulsing blue circle for the user's location (styles in globals.css). */
const userIcon = L.divIcon({
  className: "user-marker-pulse",
  html: `<div class="user-marker-pulse__dot" aria-hidden></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

/** Green pin-style icon for pharmacy locations. */
const pharmacyIcon = L.divIcon({
  className: "pharmacy-marker",
  html: `<div class="pharmacy-marker__pin" aria-hidden></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 24],
});

/** Adjusts map bounds to include user location and all pharmacy markers. */
function FitBounds({
  userLat,
  userLng,
  pharmacies,
}: {
  userLat: number;
  userLng: number;
  pharmacies: PharmacyDoc[];
}) {
  const map = useMap();
  useEffect(() => {
    const points: [number, number][] = [[userLat, userLng]];
    pharmacies.forEach((p) => points.push([p.lat, p.lng]));
    if (points.length === 1) {
      map.setView(points[0], 14);
    } else {
      map.fitBounds(points, { padding: [40, 40], maxZoom: 14 });
    }
  }, [map, userLat, userLng, pharmacies]);
  return null;
}

export type MapProps = {
  userLocation: { lat: number; lng: number };
  pharmacies: PharmacyDoc[];
};

function Map({ userLocation, pharmacies }: MapProps) {
  const { lat, lng } = userLocation;
  return (
    <MapContainer
      center={[lat, lng]}
      zoom={13}
      className="h-full w-full"
      scrollWheelZoom
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[lat, lng]} icon={userIcon}>
        <Popup>You are here</Popup>
      </Marker>
      {pharmacies.map((p) => (
        <Marker key={p._id} position={[p.lat, p.lng]} icon={pharmacyIcon}>
          <Popup>
            <strong>{p.name}</strong>
            <br />
            {p.address}
            <br />
            Closes {p.closingTime}
          </Popup>
        </Marker>
      ))}
      <FitBounds userLat={lat} userLng={lng} pharmacies={pharmacies} />
    </MapContainer>
  );
}

export default Map;

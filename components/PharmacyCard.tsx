"use client";

import { MapPin, Phone, Navigation } from "lucide-react";

export type PharmacyDoc = {
  _id: string;
  name: string;
  address: string;
  phone: string;
  isOnDuty: boolean;
  lat: number;
  lng: number;
  closingTime: string;
  distanceMeters: number;
};

function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

function googleMapsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

export function PharmacyCard({
  pharmacy,
}: {
  pharmacy: PharmacyDoc;
}) {
  const distance = formatDistance(pharmacy.distanceMeters);

  return (
    <article className="rounded-2xl bg-white p-4 shadow-md">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-teal-700">
            {distance} away
          </p>
          <h3 className="mt-1 text-lg font-semibold text-gray-900">
            {pharmacy.name}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-600">
            <MapPin className="h-4 w-4 shrink-0 text-teal-600" aria-hidden />
            <span>{pharmacy.address}</span>
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
          NOW OPEN
        </span>
      </div>
      <p className="text-sm text-gray-500">Closes at {pharmacy.closingTime}</p>

      <div className="mt-4 flex gap-3">
        <a
          href={`tel:${pharmacy.phone.replace(/\s/g, "")}`}
          className="flex flex-1 items-center justify-center gap-2 rounded-full bg-teal-700 py-3 text-white shadow-md transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
          aria-label={`Call ${pharmacy.name}`}
        >
          <Phone className="h-5 w-5" aria-hidden />
          <span>Call Now</span>
        </a>
        <a
          href={googleMapsUrl(pharmacy.lat, pharmacy.lng)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center gap-2 rounded-full bg-orange-500 py-3 text-white shadow-md transition hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:ring-offset-2"
          aria-label={`Get directions to ${pharmacy.name}`}
        >
          <Navigation className="h-5 w-5" aria-hidden />
          <span>Get Directions</span>
        </a>
      </div>
    </article>
  );
}

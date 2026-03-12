"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { MapPin, Cross, Loader2 } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PharmacyCard } from "@/components/PharmacyCard";
import type { PharmacyDoc } from "@/components/PharmacyCard";

// Dynamic import to prevent SSR: Leaflet uses window/document
const Map = dynamic(() => import("@/components/Map"), {
  ssr: false,
  loading: () => (
    <div
      className="h-full w-full animate-pulse rounded-lg bg-gray-300"
      aria-hidden
    />
  ),
});

type Location = { lat: number; lng: number };

export default function Home() {
  const [location, setLocation] = useState<Location | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string>("");

  const pharmacies = useQuery(
    api.pharmacies.getNearestOpen,
    location ? { lat: location.lat, lng: location.lng } : "skip"
  ) as PharmacyDoc[] | undefined;

  const handleFindNearest = useCallback(() => {
    setError("");
    setIsLocating(true);

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setIsLocating(false);
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setError(
            "Location access was denied. Please enable location in your browser or device settings to find nearby pharmacies."
          );
        } else {
          setError(
            "We couldn't get your location. Please check your connection and try again."
          );
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <header className="flex shrink-0 items-center gap-2 border-b border-gray-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2 text-teal-700">
          <Cross className="h-7 w-7" aria-hidden />
          <MapPin className="h-5 w-5" aria-hidden />
        </div>
        <h1 className="text-xl font-semibold text-gray-900">
          Pharmacie Garde MA
        </h1>
      </header>

      {/* Initial / loading: hero + button */}
      {!location && (
        <main className="flex flex-1 flex-col items-center justify-center px-6 py-12">
          <p className="mb-8 max-w-sm text-center text-gray-600">
            Find the nearest open pharmacy in Morocco. One tap to search.
          </p>
          <button
            type="button"
            onClick={handleFindNearest}
            disabled={isLocating}
            className="flex items-center gap-3 rounded-full bg-orange-500 px-10 py-4 text-lg font-semibold text-white shadow-md transition hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:ring-offset-2 disabled:opacity-70"
            aria-busy={isLocating}
            aria-label="Find nearest open pharmacy using your location"
          >
            {isLocating ? (
              <>
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden />
                Acquiring GPS...
              </>
            ) : (
              "Find Nearest Open Pharmacy"
            )}
          </button>
          {error && (
            <p
              role="alert"
              className="mt-6 max-w-sm text-center text-sm text-red-600"
            >
              {error}
            </p>
          )}
        </main>
      )}

      {/* Result: map (top half) + scrollable bottom sheet */}
      {location && (
        <main className="flex flex-1 flex-col overflow-hidden">
          <section
            className="h-[50vh] min-h-[240px] shrink-0"
            aria-label="Map of nearby pharmacies"
          >
            <Map
              userLocation={{ lat: location.lat, lng: location.lng }}
              pharmacies={pharmacies ?? []}
            />
          </section>
          <section
            className="flex flex-1 flex-col overflow-hidden rounded-t-3xl bg-gray-100 shadow-md"
            aria-label="Nearest open pharmacies"
          >
            <div className="flex-1 overflow-y-auto px-4 pb-8 pt-6">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Nearest open pharmacies
              </h2>
              {pharmacies === undefined ? (
                <p className="text-gray-500">Loading…</p>
              ) : pharmacies.length === 0 ? (
                <p className="text-gray-600">
                  No open pharmacies found within 10 km. Try again later or
                  check back during on-duty hours.
                </p>
              ) : (
                <ul className="flex flex-col gap-4">
                  {pharmacies.map((pharmacy) => (
                    <li key={pharmacy._id}>
                      <PharmacyCard pharmacy={pharmacy} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </main>
      )}
    </div>
  );
}

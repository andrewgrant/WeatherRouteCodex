import type { Coordinates, GeocodeResult, GeocodingProvider, RouteSummary, RoutingProvider } from "./types";

const GOOGLE_MAPS_BASE_URL = "https://maps.googleapis.com/maps/api";

export class GoogleMapsProvider implements GeocodingProvider, RoutingProvider {
  readonly name = "google";

  constructor(private readonly apiKey: string) {
    if (!apiKey) {
      throw new Error("Google Maps API key is required.");
    }
  }

  async geocode(query: string): Promise<GeocodeResult[]> {
    const url = new URL(`${GOOGLE_MAPS_BASE_URL}/geocode/json`);
    url.searchParams.set("address", query);
    url.searchParams.set("key", this.apiKey);

    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Google geocoding failed: ${response.status}`);
    }

    const data = (await response.json()) as {
      results: Array<{
        formatted_address: string;
        geometry: { location: { lat: number; lng: number } };
      }>;
    };

    return data.results.map((result) => ({
      label: result.formatted_address,
      coordinates: { latitude: result.geometry.location.lat, longitude: result.geometry.location.lng }
    }));
  }

  async route(start: Coordinates, end: Coordinates): Promise<RouteSummary> {
    const url = new URL(`${GOOGLE_MAPS_BASE_URL}/directions/json`);
    url.searchParams.set("origin", `${start.latitude},${start.longitude}`);
    url.searchParams.set("destination", `${end.latitude},${end.longitude}`);
    url.searchParams.set("key", this.apiKey);

    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Google routing failed: ${response.status}`);
    }

    const data = (await response.json()) as {
      routes: Array<{
        legs: Array<{ distance: { value: number }; duration: { value: number } }>;
      }>;
    };

    const [route] = data.routes;
    if (!route || route.legs.length === 0) {
      throw new Error("No routes returned from Google.");
    }

    const totals = route.legs.reduce(
      (acc, leg) => {
        acc.distanceMeters += leg.distance.value;
        acc.durationSeconds += leg.duration.value;
        return acc;
      },
      { distanceMeters: 0, durationSeconds: 0 }
    );

    return totals;
  }
}

export const createGoogleMapsProvider = () => {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_MAPS_API_KEY is not configured.");
  }

  return new GoogleMapsProvider(apiKey);
};

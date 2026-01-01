import type { Coordinates, GeocodeResult, GeocodingProvider, RouteSummary, RoutingProvider } from "./types";

const MAPBOX_BASE_URL = "https://api.mapbox.com";

export class MapboxProvider implements GeocodingProvider, RoutingProvider {
  readonly name = "mapbox";

  constructor(private readonly accessToken: string) {
    if (!accessToken) {
      throw new Error("Mapbox access token is required.");
    }
  }

  async geocode(query: string): Promise<GeocodeResult[]> {
    const url = new URL(`${MAPBOX_BASE_URL}/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json`);
    url.searchParams.set("access_token", this.accessToken);
    url.searchParams.set("limit", "5");

    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Mapbox geocoding failed: ${response.status}`);
    }

    const data = (await response.json()) as {
      features: Array<{
        place_name: string;
        center: [number, number];
      }>;
    };

    return data.features.map((feature) => ({
      label: feature.place_name,
      coordinates: { latitude: feature.center[1], longitude: feature.center[0] }
    }));
  }

  async route(start: Coordinates, end: Coordinates): Promise<RouteSummary> {
    const coordinates = `${start.longitude},${start.latitude};${end.longitude},${end.latitude}`;
    const url = new URL(`${MAPBOX_BASE_URL}/directions/v5/mapbox/driving/${coordinates}`);
    url.searchParams.set("access_token", this.accessToken);
    url.searchParams.set("geometries", "geojson");

    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Mapbox routing failed: ${response.status}`);
    }

    const data = (await response.json()) as {
      routes: Array<{
        distance: number;
        duration: number;
        geometry: {
          type: "LineString";
          coordinates: Array<[number, number]>;
        };
      }>;
    };

    const [route] = data.routes;
    if (!route) {
      throw new Error("No routes returned from Mapbox.");
    }

    return {
      distanceMeters: route.distance,
      durationSeconds: route.duration,
      geometry: route.geometry
    };
  }
}

export const createMapboxProvider = () => {
  const token = process.env.MAPBOX_ACCESS_TOKEN;
  if (!token) {
    throw new Error("MAPBOX_ACCESS_TOKEN is not configured.");
  }

  return new MapboxProvider(token);
};

import type { GeocodingProvider, RoutingProvider } from "./types";
import { createGoogleMapsProvider } from "./google";
import { createMapboxProvider } from "./mapbox";

export type ProviderName = "mapbox" | "google";

const resolveProviderName = (envValue: string | undefined, fallback: ProviderName) => {
  if (!envValue) {
    return fallback;
  }

  return envValue === "google" ? "google" : "mapbox";
};

export const getGeocodingProvider = (): GeocodingProvider => {
  const providerName = resolveProviderName(process.env.GEOCODING_PROVIDER, "mapbox");

  return providerName === "google" ? createGoogleMapsProvider() : createMapboxProvider();
};

export const getRoutingProvider = (): RoutingProvider => {
  const providerName = resolveProviderName(process.env.ROUTING_PROVIDER, "mapbox");

  return providerName === "google" ? createGoogleMapsProvider() : createMapboxProvider();
};

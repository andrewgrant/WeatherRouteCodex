export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type GeocodeResult = {
  label: string;
  coordinates: Coordinates;
};

export type RouteSummary = {
  distanceMeters: number;
  durationSeconds: number;
  geometry?: {
    type: "LineString";
    coordinates: Array<[number, number]>;
  };
};

export interface GeocodingProvider {
  readonly name: string;
  geocode(query: string): Promise<GeocodeResult[]>;
}

export interface RoutingProvider {
  readonly name: string;
  route(start: Coordinates, end: Coordinates): Promise<RouteSummary>;
}

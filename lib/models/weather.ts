export type WeatherConditions = "clear" | "partly_cloudy" | "cloudy" | "rain" | "snow" | "thunder" | "fog";

export type NormalizedWeather = {
  temperatureC: number;
  conditions: WeatherConditions;
  precipProbability: number;
  snowProbability: number;
  iconKey: string;
};

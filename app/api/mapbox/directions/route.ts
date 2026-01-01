import { NextResponse } from "next/server";
import { getRoutingProvider } from "@/lib/providers";

const parseCoordinates = (value: string | null) => {
  if (!value) {
    return null;
  }

  const [lat, lon] = value.split(",").map((segment) => Number(segment.trim()));
  if (Number.isNaN(lat) || Number.isNaN(lon)) {
    return null;
  }

  return { latitude: lat, longitude: lon };
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const startParam = searchParams.get("start");
  const endParam = searchParams.get("end");

  const start = parseCoordinates(startParam);
  const end = parseCoordinates(endParam);

  if (!start || !end) {
    return NextResponse.json(
      { error: "Missing or invalid start/end parameters. Use 'lat,lon'." },
      { status: 400 }
    );
  }

  try {
    const provider = getRoutingProvider();
    const route = await provider.route(start, end);

    return NextResponse.json({ route });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

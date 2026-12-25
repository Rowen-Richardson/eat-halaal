import { NextRequest, NextResponse } from "next/server";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";

const execFileAsync = promisify(execFile);

async function searchOpenPlaces(query: string) {
  const script = path.join(process.cwd(), "scripts", "openplaces-search.mjs");
  const { stdout } = await execFileAsync(process.execPath, [script, query], {
    timeout: 20000,
    maxBuffer: 1024 * 1024,
  });
  return JSON.parse(stdout) as Array<Record<string, unknown>>;
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim();
  const latitude = request.nextUrl.searchParams.get("lat");
  const longitude = request.nextUrl.searchParams.get("lng");
  if (!query) {
    return NextResponse.json({ error: "A search query is required." }, { status: 400 });
  }

  try {
    let locality = "";
    if (latitude && longitude) {
      try {
        const reverse = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(longitude)}&zoom=12`,
          {
            headers: { "User-Agent": "EatHalaal/1.0 (place suggestions)" },
            signal: AbortSignal.timeout(3000),
          },
        );
        if (reverse.ok) {
          const location = await reverse.json();
          locality = location.address?.city || location.address?.town || location.address?.suburb || location.address?.municipality || "";
        }
      } catch {
        locality = "";
      }
    }

    const localQuery = `${query} restaurant${locality ? ` in ${locality}` : ""}`;
    let places = await searchOpenPlaces(localQuery);
    if (!places.length && locality) {
      places = await searchOpenPlaces(`${query} restaurant`);
    }
    const restaurantPlaces = places.filter((place) => {
      const categories = [
        typeof place.category === "string" ? place.category : "",
        ...(Array.isArray(place.categories) ? place.categories.filter((category): category is string => typeof category === "string") : []),
      ].join(" ").toLowerCase();
      if (!categories) return true;
      return /restaurant|food|cafe|coffee|burger|pizza|bakery|takeaway|grill|barbecue|diner|eatery|bistro/.test(categories);
    });
    return NextResponse.json({
      results: restaurantPlaces.map((place) => ({
        id: place.id,
        name: place.name,
        address: place.address,
        street: place.street,
        district: place.district,
        city: place.city,
        postalCode: place.postalCode,
        province: place.district,
        phone: place.phone,
        website: place.website,
        latitude: place.latitude,
        longitude: place.longitude,
        rating: place.rating,
        reviewCount: place.reviews,
        price: place.price,
        hours: place.hours,
        image: typeof place.image === "string"
          ? place.image.replace(/w\d+-h\d+-k-no/, "w1200-h800-k-no")
          : undefined,
        category: place.category,
        categories: place.categories,
      })),
    });
  } catch (error) {
    console.error("OpenPlaces search failed", error);
    return NextResponse.json(
      { error: "Place search is unavailable. Please try again or enter the details manually." },
      { status: 502 },
    );
  }
}

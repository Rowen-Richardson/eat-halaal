import { OpenPlaces } from "openplaces";

const query = process.argv.slice(2).join(" ").trim();
if (!query) {
  console.error("A search query is required.");
  process.exit(2);
}

try {
  const client = new OpenPlaces();
  const places = await client.places.search(query, { limit: 8 });
  process.stdout.write(JSON.stringify(places));
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}

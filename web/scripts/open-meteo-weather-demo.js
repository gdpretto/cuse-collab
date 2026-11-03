// D09: standalone script that calls the Open-Meteo API directly, outside
// of CuseCollab's own app code, to explore making an external HTTP request.
// No API key is needed for Open-Meteo's free, non-commercial forecast API
// (see https://open-meteo.com/en/terms): under 10,000 requests/day, 5,000/hour,
// 600/minute. This makes ONE request and prints the response — it is not
// wired into the app and does not add a weather feature to CuseCollab.
//
// Run with: node web/scripts/open-meteo-weather-demo.js
// (uses Node's built-in global fetch — no extra dependencies, no secrets)

const SYRACUSE_LATITUDE = 43.0481;
const SYRACUSE_LONGITUDE = -76.1474;

const url = new URL("https://api.open-meteo.com/v1/forecast");
url.searchParams.set("latitude", String(SYRACUSE_LATITUDE));
url.searchParams.set("longitude", String(SYRACUSE_LONGITUDE));
url.searchParams.set(
  "current",
  "temperature_2m,wind_speed_10m,weather_code,precipitation"
);
url.searchParams.set("timezone", "America/New_York");

async function main() {
  const response = await fetch(url);
  const body = await response.json();

  console.log(`Request: GET ${url}`);
  console.log(`Status: ${response.status} ${response.statusText}`);
  console.log("Response body:");
  console.log(JSON.stringify(body, null, 2));
}

main().catch((error) => {
  console.error("Request failed:", error);
  process.exitCode = 1;
});

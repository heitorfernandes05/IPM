const BASE_URL = "http://localhost:3000";

export async function apiGet(path) {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) {
    throw new Error(`API error ${res.status}`);
  }
  return res.json();
}

export function fetchCityStats() {
  return apiGet("/city-stats");
}

export function fetchListings() {
  return apiGet("/listings");
}

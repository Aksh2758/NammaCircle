/** GPS is local to the device; no Maps key or paid API is used. */
export async function detectLocation(): Promise<{ locality: string; area: string }> {
  if (!navigator.geolocation) throw new Error("Location is unavailable on this device. Enter your area manually.");
  const position = await new Promise<GeolocationPosition>((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 15000, maximumAge: 300000 }));
  const { latitude, longitude } = position.coords;
  const key = `location:${latitude.toFixed(3)},${longitude.toFixed(3)}`;
  const cached = sessionStorage.getItem(key);
  if (cached) return JSON.parse(cached);
  const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude.toFixed(3)}&lon=${longitude.toFixed(3)}&zoom=16&accept-language=en`);
  if (!response.ok) throw new Error("Area lookup is unavailable. Please enter your area manually.");
  const { address = {} } = await response.json();
  const city = address.city || address.town || address.village || address.county || "";
  const neighbourhood = address.suburb || address.city_district || address.neighbourhood || "";
  const result = { locality: [neighbourhood, city].filter(Boolean).join(", "), area: address.neighbourhood || address.road || neighbourhood };
  if (!result.locality) throw new Error("Please confirm your locality manually.");
  sessionStorage.setItem(key, JSON.stringify(result));
  return result;
}
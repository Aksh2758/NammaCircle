/** GPS is local to the device; no Maps key or paid API is used. */
export async function detectLocation(): Promise<string> {
  if (!navigator.geolocation) throw new Error("Location is unavailable on this device. Enter your area manually.");
  const position = await new Promise<GeolocationPosition>((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 15000, maximumAge: 300000 }));
  // Deliberately no reverse-geocoder: public services require app-wide limits,
  // which an offline browser prototype cannot guarantee.
  return `Location detected (accuracy approximately ${Math.round(position.coords.accuracy)} m). Enter your locality and street below; automatic address lookup is not configured.`;
}
/** GPS is local to the device; no Maps key or paid API is used. */
export type DeviceLocation = { latitude: number; longitude: number; accuracy: number };

export async function detectLocation(): Promise<DeviceLocation> {
  if (!navigator.geolocation) throw new Error("Location is unavailable on this device. Enter your area manually.");
  const position = await new Promise<GeolocationPosition>((resolve, reject) => {
    // Native GPS timeout excludes time spent waiting on the permission prompt.
    const timer = window.setTimeout(() => reject(new Error("Location permission timed out. Enter your area manually.")), 15000);
    navigator.geolocation.getCurrentPosition((position) => { window.clearTimeout(timer); resolve(position); }, (error) => { window.clearTimeout(timer); reject(error); }, { timeout: 15000, maximumAge: 300000 });
  });
  // Deliberately no reverse-geocoder: public services require app-wide limits,
  // which an offline browser prototype cannot guarantee.
  return { latitude: position.coords.latitude, longitude: position.coords.longitude, accuracy: Math.round(position.coords.accuracy) };
}
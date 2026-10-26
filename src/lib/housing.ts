import type { User } from "./seed";
export function validHousing(user: Pick<User, "locality" | "area" | "society" | "homeType">) {
  return !!user.locality.trim() && !!user.area?.trim() && (user.homeType !== "Apartment" || !!user.society.trim());
}
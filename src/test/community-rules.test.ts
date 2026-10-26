import { describe, expect, it, vi, afterEach } from "vitest";
import { canSeePost, canJoinGroup } from "@/lib/visibility";
import { seedUsers, seedPosts, seedGroups } from "@/lib/seed";
import { validHousing } from "@/lib/housing";
import { detectLocation } from "@/lib/location";
import { translateLocally } from "@/lib/translation";

afterEach(() => vi.restoreAllMocks());
describe("Neighbourhood access", () => {
  const me = seedUsers[0];
  const post = seedPosts[0];
  if (!me || !post) throw new Error("Missing fixtures");
  it("never exposes apartment-only posts through editable demo residency", () => {
    expect(canSeePost({ ...post, scope: "society", society: me.society }, me, me)).toBe(false);
  });
  it("does not allow apartment group membership without trusted verification", () => {
    const group = seedGroups[0];
    if (!group) throw new Error("Missing group");
    expect(canJoinGroup(group, me)).toBe(false);
  });
  it("keeps area posts in the same locality", () => {
    expect(canSeePost({ ...post, scope: "area" }, me, { ...me, locality: "Saket, New Delhi" })).toBe(false);
    expect(canSeePost({ ...post, scope: "area" }, me, me)).toBe(true);
  });
  it("does not display orphaned posts", () => expect(canSeePost(post, me)).toBe(false));
  it.each(["Own house", "Rented house"] as const)("allows %s without an apartment", (homeType) => {
    expect(validHousing({ locality: "Indiranagar, Bengaluru", area: "12th Main", homeType, society: "" })).toBe(true);
  });
  it("requires an apartment name for apartment housing", () => {
    expect(validHousing({ locality: "Indiranagar, Bengaluru", area: "12th Main", homeType: "Apartment", society: "" })).toBe(false);
  });
  it("GPS never calls a paid or external address service", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    Object.defineProperty(navigator, "geolocation", { configurable: true, value: { getCurrentPosition: (success: (p: unknown) => void) => success({ coords: { accuracy: 30 } }) } });
    await detectLocation();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
  it("unsupported translation never calls a paid translation service", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await expect(translateLocally("Neighbourhood notice", "hi")).rejects.toThrow("isn't supported");
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
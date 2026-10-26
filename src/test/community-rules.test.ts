import { describe, expect, it, vi, afterEach } from "vitest";
import { canSeePost, canJoinGroup } from "@/lib/visibility";
import { seedUsers, seedPosts, seedGroups, upgradeDemoHousing } from "@/lib/seed";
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
  it("has three apartment demo residents", () => expect(seedUsers.filter((u) => u.homeType === "Apartment")).toHaveLength(3));
  it("has two own-house demo residents", () => expect(seedUsers.filter((u) => u.homeType === "Own house")).toHaveLength(2));
  it("has one rented-house demo resident", () => expect(seedUsers.filter((u) => u.homeType === "Rented house")).toHaveLength(1));
  it("accepts a locality outside the sample list", () => expect(validHousing({ locality: "Bally, Howrah", area: "Station Road", homeType: "Rented house", society: "" })).toBe(true));
  it("upgrades old demo housing without overwriting edited profiles", () => {
    const old = seedUsers.map(({ homeType, ...u }) => u);
    expect(upgradeDemoHousing(old).filter((u) => u.homeType === "Own house")).toHaveLength(2);
    expect(upgradeDemoHousing([{ ...me, homeType: "Rented house", area: "My street", society: "" }])[0]?.area).toBe("My street");
  });
  it("GPS never calls a paid or external address service", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    Object.defineProperty(navigator, "geolocation", { configurable: true, value: { getCurrentPosition: (success: (p: unknown) => void) => success({ coords: { latitude: 22.65, longitude: 88.34, accuracy: 30 } }) } });
    expect(await detectLocation()).toEqual({ latitude: 22.65, longitude: 88.34, accuracy: 30 });
    expect(fetchSpy).not.toHaveBeenCalled();
  });
  it("unsupported translation never calls a paid translation service", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await expect(translateLocally("Neighbourhood notice", "hi")).rejects.toThrow("isn't supported");
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
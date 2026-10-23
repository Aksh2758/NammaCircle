import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_maps";
const LANG_NAMES = ["English", "Hindi", "Bengali", "Telugu", "Marathi", "Tamil", "Gujarati", "Kannada", "Malayalam", "Punjabi"] as const;

type Comp = { long_name: string; types: string[] };

export const reverseGeocode = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).parse(d))
  .handler(async ({ data }) => {
    const lovable = process.env["LOVABLE_API_KEY"];
    const maps = process.env["GOOGLE_MAPS_API_KEY"];
    if (!lovable || !maps) return { error: "Location lookup is not set up yet." };
    const lat = data.lat.toFixed(4), lng = data.lng.toFixed(4);
    const res = await fetch(`${GATEWAY_URL}/maps/api/geocode/json?latlng=${lat},${lng}`, {
      headers: { Authorization: `Bearer ${lovable}`, "X-Connection-Api-Key": maps },
    });
    if (!res.ok) {
      console.error("Geocode failed", res.status, await res.text());
      return { error: `Location lookup failed (${res.status}).` };
    }
    const json = (await res.json()) as { status: string; results: { address_components: Comp[] }[] };
    if (json.status !== "OK" || !json.results.length) return { error: "Couldn't find an address for your location." };
    const comps = json.results.flatMap((r) => r.address_components);
    const pick = (...types: string[]) => types.map((t) => comps.find((c) => c.types.includes(t))?.long_name).find(Boolean) ?? "";
    const city = pick("locality", "administrative_area_level_3", "administrative_area_level_2");
    const sub = pick("sublocality_level_1", "sublocality", "neighborhood") || city;
    const area = pick("sublocality_level_2", "sublocality_level_3", "neighborhood", "route") || sub;
    return { city, sub, area };
  });

export const translatePost = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ text: z.string().min(1).max(1500), target: z.enum(LANG_NAMES) }).parse(d))
  .handler(async ({ data }) => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) return { error: "Translation is not set up yet." };
    try {
      const provider = createOpenAI({
        baseURL: "https://ai.gateway.lovable.dev/v1",
        apiKey,
        headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
      });
      const result = streamText({
        model: provider.responses("openai/gpt-6-astra"),
        instructions: `Translate the user's neighbourhood post into ${data.target}. Keep names, places, numbers, emojis and prices as they are. Use simple everyday words. Reply with only the translation.`,
        messages: [{ role: "user", content: data.text }],
        providerOptions: { openai: { store: false, forceReasoning: true, reasoningEffort: "low" } },
      });
      const text = (await result.text).trim();
      if (!text) return { error: "Translation was not available for this post." };
      return { text };
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode;
      console.error("Translate failed", status, e);
      if (status === 429) return { error: "Too many translations right now. Try again in a minute." };
      if (status === 402) return { error: "AI credits have run out for this app." };
      return { error: "Translation failed. Please try again later." };
    }
  });

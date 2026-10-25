type LocalTranslator = { translate: (text: string) => Promise<string>; destroy: () => void };
type TranslatorFactory = { availability: (options: { sourceLanguage: string; targetLanguage: string }) => Promise<string>; create: (options: { sourceLanguage: string; targetLanguage: string }) => Promise<LocalTranslator> };

/** Browser-managed translation only. Never sends text to a paid translation service. */
export async function translateLocally(text: string, targetLanguage: string) {
  if (targetLanguage === "en") throw new Error("Choose a different language first. Automatic translation currently assumes English source posts.");
  const factory = (window as unknown as { Translator?: TranslatorFactory }).Translator;
  if (!factory) throw new Error("Free on-device translation isn't supported by this browser. No paid service was contacted.");
  const options = { sourceLanguage: "en", targetLanguage };
  const availability = await factory.availability(options);
  if (availability === "unavailable") throw new Error("Free on-device translation isn't available for this language on your device.");
  if (availability !== "available" && !window.confirm("Your browser needs to download a language model. Mobile data charges may apply. Download it?")) throw new Error("Translation cancelled. No language model was downloaded.");
  const translator = await factory.create(options);
  try { return await translator.translate(text); } finally { translator.destroy(); }
}
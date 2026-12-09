/** How sound plays after a correct answer: a chime, or the answer spoken. */
export type SoundMode = "correct" | "speak";

/** The games' saved sound setting. */
export type SoundSetting =
  | { enabled: true; type: SoundMode }
  | { enabled: false };

/** The default: a chime when you're right. */
export const CHIME_SOUND: SoundSetting = { enabled: true, type: "correct" };

/** "Sound off", "Chime" or "Say aloud", as the sound choices name them. */
export const soundLabel = (sound: SoundSetting) => {
  if (!sound.enabled) return "Sound off";
  return sound.type === "speak" ? "Say aloud" : "Chime";
};

/** "Chime · Random order": closed session options' one-line summary. */
export const sessionSummary = (
  sound: SoundSetting,
  parts: (string | false | null | undefined)[]
) => [soundLabel(sound), ...parts].filter(Boolean).join(" · ");

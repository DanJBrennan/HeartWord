const ARFAK_SCORE = {
  name: "Arfak (West Papua)",
  palette: [
    "keucoawa: breathy tones inspired by a wide, single-hole bamboo wind instrument",
    "funa: rounded, resonant tones inspired by a blown triton shell",
    "pikon: light, pulsing overtones inspired by the mouth instrument documented in wider Arfak dance",
  ],
  references: [
    "https://p2k.stekom.ac.id/ensiklopedia/Tari_Tumbu_Tanah#Alat_musik",
    "https://garuda.kemdiktisaintek.go.id/documents/detail/6932750",
  ],
};

// These language editions share a producer-selected score palette. The
// mapping is not a claim of identical instrument names or performance practice.
const scoreByLanguage: ReadonlyMap<string, typeof ARFAK_SCORE> = new Map([
  ["hatam", ARFAK_SCORE],
  ["meyah", ARFAK_SCORE],
  ["sougb", ARFAK_SCORE],
]);

export function regionalScore(language: string) {
  return scoreByLanguage.get(language.trim().toLowerCase());
}

export function regionalScoreDirection(score: NonNullable<ReturnType<typeof regionalScore>>) {
  return `Use this ${score.name} palette as inspiration for an original instrumental score: ${score.palette.join("; ")}. Where it serves the passage, let a local instrument introduce a theme, then let an orchestra or larger ensemble develop it while the local sound remains part of the piece. Let the chapter's emotional arc guide when the arrangement grows and falls away. Keep narration and dialogue in the foreground. Keep the score outside the story world and avoid quoting traditional songs, imitating ceremonial performances, or adding voices.`;
}

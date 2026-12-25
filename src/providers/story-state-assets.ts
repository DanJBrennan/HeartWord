export type StoryStateAsset = {
  category: string;
  path: string;
  story_state?: string | null;
  available_from_verse?: string | null;
  available_through_verse?: string | null;
  asset_role?: string | null;
};

function versePosition(verseRef: string | null | undefined) {
  const match = verseRef?.trim().match(/^(.+?)\s+(\d+):(\d+)(?:-\d+)?$/);
  return match ? { book: match[1]!.toLowerCase(), chapter: Number(match[2]), verse: Number(match[3]) } : null;
}

/** Excludes proof images and state-bound references unless a shot supplies an
 * in-range canonical verse. This prevents later-story healing references from
 * leaking into an earlier frame through ordinary asset ordering. */
export function sceneReferenceAssetsForVerse<T extends StoryStateAsset>(assets: T[], verseRef?: string) {
  const position = versePosition(verseRef);
  const eligible = assets.filter((asset) => {
    // Approved canonical poses may be named `base_pose` or
    // `story_state_pose`; only comparison proofs are deliberately excluded
    // from ordinary generation references.
    if ((asset.asset_role ?? "scene_reference") === "comparison_proof") return false;
    if (!asset.story_state && !asset.available_from_verse && !asset.available_through_verse) return true;
    if (!position) return false;
    const from = versePosition(asset.available_from_verse);
    const through = versePosition(asset.available_through_verse);
    if ((asset.available_from_verse && !from) || (asset.available_through_verse && !through)) return false;
    // A temporary costume on a global character belongs to one passage.
    if ([from, through].some(bound => bound && (bound.book !== position.book || bound.chapter !== position.chapter))) return false;
    return (!from || position.verse >= from.verse) && (!through || position.verse <= through.verse);
  });
  // A matching state pose replaces the ordinary pose before freshness sorting.
  // Keep independent identity references and other eligible states.
  const replacements = new Set(eligible.filter(a => a.asset_role === "story_state_pose" && a.story_state).map(a => a.category));
  return eligible.filter(a => a.story_state || !replacements.has(a.category));
}

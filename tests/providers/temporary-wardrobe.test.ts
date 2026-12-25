import { expect, it } from "vitest";
import { sceneReferenceAssetsForVerse } from "../../src/providers/story-state-assets.js";

const assets = [
  { category: "headshot", path: "identity" },
  { category: "body_pose", path: "ordinary" },
  { category: "body_pose", path: "radiant", story_state: "transfiguration",
    asset_role: "story_state_pose", available_from_verse: "Mark 9:2", available_through_verse: "Mark 9:8" }
];

it.each(["Mark 9:2", "mark 9:3-4", "Mark 9:8"])("selects the temporary wardrobe with the approved face at %s", ref => {
  expect(sceneReferenceAssetsForVerse(assets, ref).map(a => a.path)).toEqual(["identity", "radiant"]);
});

it.each([undefined, "Mark 9:1", "Mark 9:9", "Mark 8:3", "Luke 9:3"])("keeps the ordinary wardrobe at %s", ref => {
  expect(sceneReferenceAssetsForVerse(assets, ref).map(a => a.path)).toEqual(["identity", "ordinary"]);
});

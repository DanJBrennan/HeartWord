import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { generateJsonWithImagesMetered } from "../../src/providers/gemini-text.js";
import { checkCanonicalLikeness } from "../../src/pipeline/qc/canonical-likeness.js";

vi.mock("../../src/providers/gemini-text.js", async importActual => ({
  ...await importActual<typeof import("../../src/providers/gemini-text.js")>(),
  generateJsonWithImagesMetered: vi.fn()
}));

describe("ensemble reference order", () => {
  it.each([false, true])("scores and counts only the last image with separate wardrobe %s", async separate => {
    const model = vi.mocked(generateJsonWithImagesMetered);
    model.mockResolvedValueOnce({
      result: { score: 81, instanceCount: 2, wardrobeStatus: "match", wardrobeNotes: "Same robe", notes: "Left and right" },
      costUsd: 0, usage: { promptTokenCount: 1, candidatesTokenCount: 1, thoughtsTokenCount: 0, totalTokenCount: 2 }
    });
    // Stand-in bytes make the order of the three attachments observable without a model call.
    const result = await checkCanonicalLikeness("Listener", "package.json", "AGENTS.md",
      separate ? "docs/USER_WORKFLOW.md" : undefined, "Two travellers in light robes");
    const [prompt, images, schema] = model.mock.calls.at(-1)!;
    expect(images).toHaveLength(separate ? 3 : 2);
    expect(images.at(-1)?.data).toBe(readFileSync("AGENTS.md").toString("base64"));
    expect(prompt + JSON.stringify(schema)).not.toMatch(/second image/i);
    expect(prompt).toContain("Two travellers in light robes");
    expect(prompt.includes("Image 2 is the current approved body")).toBe(separate);
    expect(JSON.stringify(schema)).toContain("Locate each counted figure");
    expect(result.instanceCount).toBe(2);
  });
});

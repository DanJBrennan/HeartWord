import { createRequire } from "node:module";
import { expect, it } from "vitest";
import { featuredCast } from "../../src/pipeline/qc/featured-cast.js";

it("counts previous close and speaking assignments once in the same language and book", () => {
  const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite");
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(`
      CREATE TABLE projects(id TEXT,language,book,chapter);
      CREATE TABLE scenes(id TEXT,project_id TEXT,sequence);
      CREATE TABLE shots(id TEXT,scene_id TEXT,sequence,dialogue_character_id,framing);
      CREATE TABLE characters(id,name);
      CREATE TABLE character_versions(id,character_id,status);
      CREATE TABLE shot_characters(shot_id TEXT,character_id);
      INSERT INTO projects VALUES (1,'hatam','mark',9),(2,'hatam','Mark',10),
        (3,'other','mark',9),(4,'hatam','john',9),(5,'hatam','mark',11);
      INSERT INTO characters VALUES ('a','elder');
      INSERT INTO character_versions VALUES ('old','a','draft'),('ref','a','approved');
      INSERT INTO scenes SELECT id,id,1 FROM projects;
      INSERT INTO shots SELECT id,id,2,'a','medium_close' FROM projects;
      INSERT INTO shot_characters VALUES (1,'a');
      INSERT INTO shots VALUES (99,1,3,'a','wide');
    `);
    expect(featuredCast(db, "1")).toHaveLength(0);
    expect(featuredCast(db, "2")).toEqual([expect.objectContaining({
      id: "a", chapter: 9, closeShots: 1, lines: 2, shots: 2, currentReferences: "ref"
    })]);
  } finally { db.close(); }
});

import type { DatabaseSync } from "node:sqlite";

/** Shot assignments are evidence of intended prominence. A current version
 * is a comparison reference, not proof of which face made a historical cut. */
export function featuredCast(db: DatabaseSync, projectId: string) {
  return db.prepare(`
    WITH appearances AS (
      SELECT shot_id, character_id FROM shot_characters
      UNION SELECT id, dialogue_character_id FROM shots WHERE dialogue_character_id IS NOT NULL
    )
    SELECT c.id, c.name, p.chapter, p.id AS projectId,
      (SELECT group_concat(id) FROM character_versions
       WHERE character_id=c.id AND status='approved') AS currentReferences,
      count(*) AS shots, sum(lower(s.framing) LIKE '%close%') AS closeShots,
      sum(CASE WHEN s.dialogue_character_id=c.id THEN 1 ELSE 0 END) AS lines,
      group_concat(sc.sequence || '.' || s.sequence) AS shotKeys
    FROM projects target JOIN projects p ON p.language=target.language
      AND lower(p.book)=lower(target.book) AND p.chapter<target.chapter
    JOIN scenes sc ON sc.project_id=p.id JOIN shots s ON s.scene_id=sc.id
    JOIN appearances a ON a.shot_id=s.id JOIN characters c ON c.id=a.character_id
    WHERE target.id=?
    GROUP BY p.id,c.id
    ORDER BY p.chapter DESC, lines DESC, closeShots DESC, shots DESC, c.id LIMIT 60
  `).all(projectId);
}

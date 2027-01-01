import { readZipEntry } from "./simple-zip.js";

/**
 * One translation-unit of source Scripture text: a paragraph from the
 * source .docx, tagged with the verse range it covers. This is the finest
 * grain of text we align to audio timing at — see the "Alignment
 * granularity" note in docs/ARCHITECTURE.md's ingestion section for why
 * paragraph-level (not single-verse) is what v1 attempts.
 */
export interface VerseGroup {
  verseStart: number;
  verseEnd: number;
  /** e.g. "Mark 2:1-5" or "Mark 2:12" for a single-verse paragraph. */
  verseRef: string;
  text: string;
}

/**
 * Extracts word/document.xml from a .docx (a plain zip container). Used
 * to shell out to the `unzip` CLI on the theory that it's "a preinstalled
 * system tool" -- true on Linux, but not on native Windows, where Dan
 * actually runs the app (see simple-zip.ts's header for the full story).
 * readZipEntry reads the zip format directly with node:zlib, no external
 * tool or npm dependency needed, and works the same on every platform.
 */
function readDocumentXml(docxPath: string): string {
  return readZipEntry(docxPath, "word/document.xml").toString("utf-8");
}

/**
 * Reduces Word's paragraph XML to plain text, one line per paragraph.
 * Crude but sufficient: we only need paragraph boundaries and their text,
 * not run-level formatting (bold/italic carry no meaning for alignment).
 */
function xmlToParagraphLines(xml: string): string[] {
  const withBreaks = xml.replace(/<w:p[ >]/g, "\n<w:p ");
  const stripped = withBreaks.replace(/<[^>]+>/g, "");
  return stripped
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

/** Published chapter identity for the opening card; never translated by a model. */
export function parseChapterTitle(docxPath: string, chapter: number): string | null {
  const first = xmlToParagraphLines(readDocumentXml(docxPath))[0]?.trim();
  if (!first || !Number.isInteger(chapter) || chapter < 1) return null;
  const match = first.match(/^(.+?)\s+(\d+)$/u);
  return match && Number(match[2]) === chapter && /\p{L}/u.test(match[1]!) ? first : null;
}

/**
 * A verse marker: one to three digits, optionally followed by a space,
 * immediately followed by a capital letter or an opening quote — matches
 * how this source docx writes verse numbers ("1Njap", "6Guru", "23 Mpe",
 * `7"No dini`). This is a heuristic tuned to the Mark 2 docx actually in
 * hand, not a general-purpose Scripture-text parser; a differently
 * formatted chapter file may need this adjusted (see "Known limitations"
 * in docs/ARCHITECTURE.md's ingestion section).
 */
// A verse may continue the previous sentence: the approved English Mark 2
// reference writes "26how ...". Accept lowercase immediately after a
// number, without also treating ordinary prose such as "40 days" as a verse.
// The Nepali ULB extract starts each paragraph with an ASCII verse number.
// Only recognize Devanagari after a number at the beginning of a paragraph.
const VERSE_MARKER = /(\d{1,3})(?:\s?(?=[A-ZÀ-Ÿ"“‘'])|(?=[a-zà-ÿ]|\([A-Z])|(?<=^\d{1,3})\s?(?=\(?[अ-ह]))/g;

/**
 * Splits one paragraph's text into its verse(s). A paragraph normally
 * carries several verses run together with no paragraph break between
 * them (this source docx does not put each verse on its own line).
 */
function splitParagraphIntoVerses(line: string): Array<{ verse: number; text: string }> {
  // Parallel references can end in a verse part such as Luk. 9:37-43a.
  if (/^\(.*\d+:\d+.*\)$/.test(line)) return [];
  const markers: Array<{ verse: number; index: number; markerLength: number }> = [];
  for (const match of line.matchAll(VERSE_MARKER)) {
    markers.push({ verse: Number(match[1]), index: match.index ?? 0, markerLength: match[0].length });
  }
  if (markers.length === 0) return [];

  const verses: Array<{ verse: number; text: string }> = [];
  for (let i = 0; i < markers.length; i++) {
    const marker = markers[i]!; // i < markers.length by the loop bound
    const start = marker.index + marker.markerLength;
    const end = i + 1 < markers.length ? markers[i + 1]!.index : line.length;
    // In Hatam the opening bracket precedes the number of a bracketed verse.
    const opening = line[marker.index - 1] === "[" ? "[" : "";
    const stop = markers[i + 1] && line[end - 1] === "[" ? end - 1 : end;
    verses.push({ verse: marker.verse, text: opening + line.slice(start, stop).trim() });
  }
  return verses;
}

/** The ESV omits these verses. Planning and voicing still require the source verse. */
export function sourceOnlyVerse(project: {language:string; book:string; chapter:number}, verse: number): boolean {
  if (project.language.toLowerCase() === "hatam" && project.book.toLowerCase() === "mark" &&
      ((project.chapter === 9 && (verse === 44 || verse === 46)) ||
       (project.chapter === 11 && verse === 26) ||
       (project.chapter === 15 && verse === 28))) return true;
  return ["hatam", "nepali"].includes(project.language.toLowerCase()) && project.book.toLowerCase() === "mark" &&
    project.chapter === 7 && verse === 16;
}

export interface VerseRecord {
  verse: number;
  text: string;
  /** Which source paragraph (0-indexed, in document order) this verse's
   *  text came from — lets a caller that needs paragraph grouping (like
   *  parseSourceText below) or paragraph-relative audio timing (like the
   *  quote-alignment exercise in scripts/quote-alignment/) recover it
   *  without re-parsing the docx. */
  paragraphIndex: number;
  /** A verse can continue before the next marker in the following paragraph. */
  continuationParagraphIndices?: number[];
}

/**
 * Parses a chapter's source .docx into individual verses, in document
 * order, skipping any paragraph with no recognizable verse marker (the
 * chapter title, pericope headings like "Yesus dimig Lewi", and
 * parallel-passage references like "(Mat. 9:9-13; Luk. 5:27-32)") — see
 * parseSourceText below for why those are excluded. This is the finer
 * grain parseSourceText groups into paragraphs; use this directly when a
 * caller needs to locate something (like a quotation) within a specific
 * verse rather than only the paragraph it's part of.
 */
export function parseSourceTextByVerse(docxPath: string): VerseRecord[] {
  return parseVerseLines(xmlToParagraphLines(readDocumentXml(docxPath)));
}

function parseVerseLines(lines: string[]): VerseRecord[] {
  const records: VerseRecord[] = [];
  let inQuotedStanza = false;
  lines.forEach((line, paragraphIndex) => {
    const previous = records.at(-1);
    // Hatam Mark 13:25 starts with a lowercase word after a spaced number.
    // Limit the exception to this verse between its two numbered neighbours.
    if (/^MARKUS\s+13$/i.test(lines[0]?.trim() ?? "") && /^24\s*“/.test(line)) {
      line = line.replace(/, 25 (?=ham nya micut .*26)/, ", 25");
    }
    const previousParagraph = previous?.continuationParagraphIndices?.at(-1) ?? previous?.paragraphIndex;
    // In the English Mark 7 quotation a verse begins on a new line as
    // "7 in vain ...". Require consecutive numbering inside the quotation
    // so ordinary quantities such as "40 days" remain prose.
    if (line.startsWith("“‘") && previous && /[,:]$/.test(previous.text) && previousParagraph === paragraphIndex - 1) {
      inQuotedStanza = true;
    }
    const poetry = inQuotedStanza && line.match(/^(\d{1,3})\s+(?=[a-z])/);
    if (poetry && previous && Number(poetry[1]) === previous.verse + 1) {
      line = poetry[1] + line.slice(poetry[0].length);
    }
    const verses = splitParagraphIntoVerses(line);
    const firstMarker = verses.length ? [...line.matchAll(VERSE_MARKER)][0] : undefined;
    const prefix = firstMarker ? line.slice(0, firstMarker.index).replace(/\[$/, "").trim() : "";
    // Mark 12 uses two different layouts for the audience's response.
    // Verse 34 ends in a separate paragraph. Verse 37 ends after the
    // heading and parallel references, immediately before marker 38.
    if (/^MARKUS\s+12$/i.test(lines[0]?.trim() ?? "")) {
      if (!firstMarker && previous?.verse === 34 && previousParagraph === paragraphIndex - 1 &&
          line === "Hon kep njap dima kui lene hi brim ningkek kep Yesus bihig ser Noni bu bi.") {
        previous.text += " " + line;
        (previous.continuationParagraphIndices ??= []).push(paragraphIndex);
        return;
      }
      if (previous?.verse === 37 && verses[0]?.verse === 38 && previousParagraph === paragraphIndex - 3 &&
          prefix === "Mpe dima lene tungwatu ningot ndig di idem yam ei Tuhan De Ig ijoi sut Yesus ningginausi nya.") {
        previous.text += " " + prefix;
        (previous.continuationParagraphIndices ??= []).push(paragraphIndex);
      }
    }
    // The Hatam quotation of David is a separate paragraph inside Jesus' speech.
    if (!firstMarker && previous?.verse === 36 && previousParagraph === paragraphIndex - 1 &&
        /^MARKUS\s+12$/i.test(lines[0]?.trim() ?? "") && previous.text.endsWith(",") &&
        /^‘Allah pai bak ditde Tuhan .+’$/.test(line) &&
        splitParagraphIntoVerses(lines[paragraphIndex + 1] ?? "")[0]?.verse === 37) {
      previous.text += " " + line;
      (previous.continuationParagraphIndices ??= []).push(paragraphIndex);
      return;
    }
    // Hatam Mark 15 prints two replies and the final sentence before
    // the heading at 33 as separate, unnumbered paragraphs.
    if (!firstMarker && previous && previousParagraph === paragraphIndex - 1 &&
        /^MARKUS\s+15$/i.test(lines[0]?.trim() ?? "") &&
        ((previous.verse === 2 && line === "Yesus buhup “Bit leu nok apaisi dima.”") ||
         (previous.verse === 14 && line === "Lene iba ighyet di kui yam bimbrua ser noni bipai “Apek Noni ei biei salibti hak ug!”") ||
         (previous.verse === 32 && line === "Yo cin di isibut di ipek yok ei biei salibti simiak Yesus cem iba ighyet bicig Noni bu."))) {
      previous.text += " " + line;
      (previous.continuationParagraphIndices ??= []).push(paragraphIndex);
      return;
    }
    // The Hatam Mark 14 typesetting separates the disciples' answer,
    // council verdict and courtyard accusation from their verse numbers.
    if (!firstMarker && previous && previousParagraph === paragraphIndex - 1 &&
        /^MARKUS\s+14$/i.test(lines[0]?.trim() ?? "") &&
        ((previous.verse === 31 && line === "Lene yo di igya kui Yesus nindigsi nya yahagom ipai bram Petrus nipaisi dima.") ||
         (previous.verse === 64 && line === "Yahagom ikos tut bipia Yesus ningon mui ba, dem mem gima ikes hukum nimai ei Noni dip.") ||
         (previous.verse === 70 && /^Jei bi lene tungwatu di igya-ya nyen ei biyati ipai kep noni bu “.+”$/.test(line)))) {
      previous.text += " " + line;
      (previous.continuationParagraphIndices ??= []).push(paragraphIndex);
      return;
    }
    // Hatam Mark 11 prints the disciples hearing Jesus and his final reply
    // in separate paragraphs without repeating the verse numbers.
    if (!firstMarker && previous && previousParagraph === paragraphIndex - 1 &&
        /^MARKUS\s+11$/i.test(lines[0]?.trim() ?? "") &&
        ((previous.verse === 14 && line === "Yo di igya kui Noni imiap nimbriomti dima.") ||
         (previous.verse === 33 && /^Lene Yesus pai biyok “.+”$/.test(line)))) {
      previous.text += " " + line;
      (previous.continuationParagraphIndices ??= []).push(paragraphIndex);
      return;
    }
    // The Hatam Mark 10 edition puts the crowd, Bartimaeus and the final
    // narration in unnumbered paragraphs. Keep their original verse anchors.
    if (!firstMarker && previous && previousParagraph === paragraphIndex - 1 &&
        /^MARKUS\s+10$/i.test(lines[0]?.trim() ?? "") &&
        ((previous.verse === 49 && /^Leu api ipai bak no di niyai tu “.+”$/.test(line)) ||
         (previous.verse === 51 && /^No di niyai tu buhup “.+”$/.test(line)) ||
         (previous.verse === 52 && /^Tirigi pai bak nok rino niyai da hanyen .+\.$/.test(line)))) {
      previous.text += " " + line;
      (previous.continuationParagraphIndices ??= []).push(paragraphIndex);
      return;
    }
    // Hatam Mark 8 prints some answers in their own unnumbered paragraph.
    // Require a complete attributed answer between a question and the
    // next consecutive verse. A bare heading or quotation is insufficient.
    if (!firstMarker && previous && previousParagraph === paragraphIndex - 1 &&
        /\?[”"]$/.test(previous.text) &&
        /^(?:Lene ibuhup|Ibuhup|Petrus simbot kep)\s+[“"][^”"]+[”"]$/.test(line) &&
        splitParagraphIntoVerses(lines[paragraphIndex + 1] ?? "")[0]?.verse === previous.verse + 1) {
      previous.text += " " + line;
      (previous.continuationParagraphIndices ??= []).push(paragraphIndex);
      return;
    }
    // Preserve unnumbered lines of the same quotation across Word paragraphs.
    const stanzaLine = inQuotedStanza;
    const runsOn = line.startsWith("“‘") && /[a-z]$/.test(line) && /^[a-z].*[,;]$/.test(lines[paragraphIndex + 1] ?? "");
    if (!runsOn && !/[,;]$/.test(line)) inQuotedStanza = false;
    if (stanzaLine && !firstMarker && previous && previousParagraph === paragraphIndex - 1 &&
        /^[“‘a-z]/.test(line) && (runsOn || /[,;.’”]$/.test(line))) {
      previous.text += " " + line;
      (previous.continuationParagraphIndices ??= []).push(paragraphIndex);
      return;
    }
    // Mark 5:9's reply is at the start of the paragraph containing v10.
    // Preserve these supplied words on v9; they are neither a heading nor
    // part of v10. Require adjacent paragraphs and consecutive verse numbers
    // so an unrelated preface is not silently attached to earlier Scripture.
    if (prefix && previous && previousParagraph === paragraphIndex - 1 && verses[0]?.verse === previous.verse + 1) {
      previous.text += " " + prefix;
      (previous.continuationParagraphIndices ??= []).push(paragraphIndex);
    }
    for (const { verse, text } of verses) {
      records.push({ verse, text, paragraphIndex });
    }
  });
  return records;
}

/**
 * Parses a chapter's source .docx into ordered verse-group paragraphs.
 * Skips any paragraph with no recognizable verse marker (the chapter
 * title, pericope headings like "Yesus dimig Lewi", and parallel-passage
 * references like "(Mat. 9:9-13; Luk. 5:27-32)") — those are translation
 * publishing conventions, not part of the read-aloud Scripture text, so
 * they have no corresponding audio and would misalign everything after
 * them if included.
 */
export interface SourceHeading {
  /** The Hatam pericope heading text, e.g. "Yesus dimig Lewi". */
  headingText: string;
  /** The parenthetical synoptic cross-reference that follows the heading
   *  in this source docx, e.g. "Mat. 9:9-13; Luk. 5:27-32" -- null if a
   *  heading has none (not expected in practice for this docx, but not
   *  assumed). */
  parallelRefs: string | null;
  /** The verse number of the first verse-marked paragraph that follows
   *  this heading -- how a heading is anchored to the text, since the
   *  docx has no other structural link between them. */
  verseStart: number;
}
/** A published non-Scripture title that the narrator may nevertheless read. */
export interface NarratedParagraphTitle { text:string; parallelRefs:string; paragraphIndex:number; verseStart:number; }
/** Only a title immediately followed by its own parenthetical references is
 * classified this way; arbitrary unnumbered prose remains untouched. */
export function parseNarratedParagraphTitles(docxPath:string):NarratedParagraphTitle[] {
  const lines=xmlToParagraphLines(readDocumentXml(docxPath)), titles:NarratedParagraphTitle[]=[];
  for(let i=1;i+2<lines.length;i++){const title=lines[i]!, refs=lines[i+1]!, following=splitParagraphIntoVerses(lines[i+2]!);
    if(!splitParagraphIntoVerses(title).length && /^\(.+\)$/.test(refs) && following.length)titles.push({text:title,parallelRefs:refs.slice(1,-1),paragraphIndex:i,verseStart:following[0]!.verse});}
  return titles;
}

/**
 * Recovers the chapter's own pericope headings and synoptic cross-
 * references -- the exact things parseSourceText/parseSourceTextByVerse
 * deliberately DISCARD because they have no corresponding audio. Scene
 * breakdown (stage 2) needs the opposite: these headings are the
 * translation's OWN scene divisions, already reviewed and published, so
 * using them is following the source text rather than inventing
 * narrative structure -- see AGENTS.md/NON_GOALS.md on not inventing
 * content beyond what the source says. Confirmed against Hatam Mark 2's
 * real docx: exactly 4 headings, matching the 4 standard synoptic
 * pericopes (healing the paralytic / calling Levi / question about
 * fasting / lord of the Sabbath), each followed by the expected
 * Matthew/Luke parallel reference.
 *
 * Same crude "no verse marker on this paragraph" signal as the functions
 * above, refined further: a parenthetical-only paragraph is a cross-
 * reference, not a heading, and the document's very first paragraph (the
 * bare chapter title, e.g. "MARKUS 2") is dropped positionally rather
 * than pattern-matched, since matching it as "no lowercase letters"
 * would also wrongly catch a heading that happened to be short and
 * capitalized.
 */
export function parseSourceHeadings(docxPath: string): SourceHeading[] {
  const xml = readDocumentXml(docxPath);
  const lines = xmlToParagraphLines(xml);
  const parsed = parseVerseLines(lines);
  const continuations = new Set(parsed.flatMap(v => v.continuationParagraphIndices ?? []));
  const verseParagraphs = new Set(parsed.map(v => v.paragraphIndex));

  const headings: SourceHeading[] = [];
  let pendingHeading: string | null = null;
  let pendingParallelRefs: string | null = null;

  for (const [index, line] of lines.entries()) {
    if (index === 0) continue;
    const verses = splitParagraphIntoVerses(line);
    if (!verses.length && (continuations.has(index) || verseParagraphs.has(index))) continue;
    if (verses.length > 0) {
      if (pendingHeading !== null) {
        headings.push({ headingText: pendingHeading, parallelRefs: pendingParallelRefs, verseStart: verses[0]!.verse });
      }
      pendingHeading = null;
      pendingParallelRefs = null;
      continue;
    }
    if (/^\(.+\)$/.test(line)) {
      pendingParallelRefs = line.slice(1, -1);
      continue;
    }
    pendingHeading = line;
  }

  return headings;
}

export function parseSourceText(docxPath: string, book: string, chapter: number): VerseGroup[] {
  const verses = parseSourceTextByVerse(docxPath);
  const bookTitle = book.charAt(0).toUpperCase() + book.slice(1);

  const groups: VerseGroup[] = [];
  let currentParagraph = -1;
  let currentVerses: Array<{ verse: number; text: string }> = [];

  const flush = () => {
    if (currentVerses.length === 0) return;
    const text = currentVerses.map((v) => v.text).join(" ");
    const verseStart = currentVerses[0]!.verse;
    const verseEnd = currentVerses[currentVerses.length - 1]!.verse;
    const verseRef =
      verseStart === verseEnd
        ? `${bookTitle} ${chapter}:${verseStart}`
        : `${bookTitle} ${chapter}:${verseStart}-${verseEnd}`;
    groups.push({ verseStart, verseEnd, verseRef, text });
  };

  for (const record of verses) {
    if (record.paragraphIndex !== currentParagraph) {
      flush();
      currentVerses = [];
      currentParagraph = record.paragraphIndex;
    }
    currentVerses.push({ verse: record.verse, text: record.text });
  }
  flush();

  return groups;
}

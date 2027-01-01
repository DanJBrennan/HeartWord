import {beforeEach,describe,expect,it,vi} from "vitest";
import {readZipEntry} from "../../src/pipeline/ingestion/simple-zip.js";
import {parseSourceHeadings,parseSourceText,parseSourceTextByVerse,sourceOnlyVerse} from "../../src/pipeline/ingestion/parse-source-text.js";

vi.mock("../../src/pipeline/ingestion/simple-zip.js",()=>({readZipEntry:vi.fn()}));
function source(paragraphs:string[]){
  vi.mocked(readZipEntry).mockReturnValue(Buffer.from('<w:document>'+paragraphs.map(p=>'<w:p><w:r><w:t>'+p+'</w:t></w:r></w:p>').join('')+'</w:document>'));
}
beforeEach(()=>vi.clearAllMocks());
describe("source verse continuations",()=>{
  it("keeps Hatam Mark 15 replies and narration once, outside the heading list",()=>{
    const answer="Yesus buhup “Bit leu nok apaisi dima.”";
    const crowd="Lene iba ighyet di kui yam bimbrua ser noni bipai “Apek Noni ei biei salibti hak ug!”";
    const men="Yo cin di isibut di ipek yok ei biei salibti simiak Yesus cem iba ighyet bicig Noni bu.";
    source(["MARKUS 15","2Pilatus",answer,"3Yesus","14Pilatus",crowd,"15Pilatus",
      "32Yesus",men,"Yesus nimaisi","(Mat. 27:45-56)","33Ug"]);
    expect(parseSourceTextByVerse("fixture.docx").map(v=>v.text)).toEqual([
      "Pilatus "+answer,"Yesus","Pilatus "+crowd,"Pilatus","Yesus "+men,"Ug"
    ]);
    expect(parseSourceHeadings("fixture.docx").map(h=>[h.verseStart,h.headingText])).toEqual([[33,"Yesus nimaisi"]]);
  });
  it("keeps Hatam Mark 12 audience responses across different heading layouts",()=>{
    const silence="Hon kep njap dima kui lene hi brim ningkek kep Yesus bihig ser Noni bu bi.";
    const crowd="Mpe dima lene tungwatu ningot ndig di idem yam ei Tuhan De Ig ijoi sut Yesus ningginausi nya.";
    source(["MARKUS 12","34Tirigi",silence,"Ihig yam","(Mat. 22:41-46)","35Tirigi 36Lewo 37Gino",
      "Yesus nisok","(Mat. 23:1-36; Luk. 20:45-47)",crowd+" 38Yesus pai"]);
    expect(parseSourceTextByVerse("fixture.docx").map(v=>v.text)).toEqual([
      "Tirigi "+silence,"Tirigi","Lewo","Gino "+crowd,"Yesus pai"
    ]);
    expect(parseSourceHeadings("fixture.docx").map(h=>h.verseStart)).toEqual([35,38]);
  });
  it("preserves all three unnumbered Hatam Mark 14 responses while keeping headings separate",()=>{
    const answers=[
      "Lene yo di igya kui Yesus nindigsi nya yahagom ipai bram Petrus nipaisi dima.",
      "Yahagom ikos tut bipia Yesus ningon mui ba, dem mem gima ikes hukum nimai ei Noni dip.",
      "Jei bi lene tungwatu di igya-ya nyen ei biyati ipai kep noni bu “Jo nibreisi.”"
    ];
    source(["MARKUS 14","31Petrus",answers[0],"Yesus ngat nadi ei Getsemani","32Yahagom",
      "64Nihyet",answers[1],"65Lene","70Noro",answers[2],"71Lene"]);
    expect(parseSourceTextByVerse("fixture.docx").filter(v=>v.continuationParagraphIndices).map(v=>v.text))
      .toEqual(["Petrus "+answers[0],"Nihyet "+answers[1],"Noro "+answers[2]]);
    expect(parseSourceHeadings("fixture.docx").map(x=>x.verseStart)).toEqual([32]);
  });
  it("keeps English Mark 12:10–11 poetry across a colon and an internal apostrophe",()=>{
    source(["Mark 12","10 Read this:", "“‘The stone", "became the cornerstone;", "11 this was the Lord’s doing,", "and it is marvelous’?”", "12They left."]);
    expect(parseSourceTextByVerse("fixture.docx").map(x=>x.text)).toEqual([
      "Read this: “‘The stone became the cornerstone;", "this was the Lord’s doing, and it is marvelous’?”", "They left."
    ]);
    expect(parseSourceHeadings("fixture.docx")).toEqual([]);
  });
  it("separates the lowercase Hatam Mark 13:25 marker without splitting ordinary numbers",()=>{
    source(["MARKUS 13","24 “Tirigi mun bi cem, 25 ham nya micut leu mpia-bbed him. 26Gima 25 days"]);
    expect(parseSourceTextByVerse("fixture.docx").map(x=>x.text)).toEqual([
      "“Tirigi mun bi cem,", "ham nya micut leu mpia-bbed him.", "Gima 25 days"
    ]);
  });
  it("keeps David's unnumbered quotation in Hatam Mark 12:36 and out of headings",()=>{
    const quote="‘Allah pai bak ditde Tuhan bipia ma agwam kui dinda com bibou doom Ade siceu nya ei amig him ug e.’";
    source(["MARKUS 12","36Lewo Daud pai tug hon Ninnei Gi Kwes di bie tut noni,",quote,"37Gino Daud"]);
    expect(parseSourceTextByVerse("fixture.docx")[0]?.text).toMatch(quote);
    expect(parseSourceHeadings("fixture.docx").some(x=>x.headingText===quote)).toBe(false);
  });
  it("keeps the separate Mark 11 narration and closing answer with their Hatam verses",()=>{
    const heard="Yo di igya kui Noni imiap nimbriomti dima.";
    const reply="Lene Yesus pai biyok “Gi nok lene Dani cem midipai igbit bije tut Ditde nisindemti nikwei leusi bi.”";
    source(["MARKUS 11","14Gima",heard,"Yesus coi ug ei Tuhan De Ig","15Mpe","33Gima rino ibuhup “Nikan tut bi.”",reply]);
    const verses=parseSourceTextByVerse("fixture.docx");
    expect(verses.map(v=>v.continuationParagraphIndices)).toEqual([[2],undefined,[6]]);
    expect(verses[0]?.text).toBe("Gima "+heard);
    expect(verses[2]?.text).toBe("Gima rino ibuhup “Nikan tut bi.” "+reply);
    expect(parseSourceHeadings("fixture.docx").map(h=>h.verseStart)).toEqual([15]);
    const project={language:"hatam",book:"mark",chapter:11};
    expect([25,26,27].filter(v=>sourceOnlyVerse(project,v))).toEqual([26]);
    expect(sourceOnlyVerse({...project,language:"meyah"},26)).toBe(false);
    expect(sourceOnlyVerse({...project,chapter:10},26)).toBe(false);
    expect(sourceOnlyVerse({...project,book:"luke"},26)).toBe(false);
  });
  it("preserves the Hatam Jericho replies and closing narration without creating headings",()=>{
    const crowd = "Leu api ipai bak no di niyai tu “Dwai, akiju kwei lewo Yesus hig na tu.”";
    const reply = "No di niyai tu buhup “Andigpoi e, akinding diyai ba, da hanyen!”";
    const closing = "Tirigi pai bak nok rino niyai da hanyen leu api noni bit Yesus kak puig dima.";
    source(["MARKUS 10","Yerikho","49Yesus “Jihig noni kwei.”",crowd,"50Haninyai","51Yesus “Ajoi sut dinggon ndei na i?”",reply,"52Yesus",closing]);
    expect(parseSourceHeadings("fixture.docx").map(h=>h.verseStart)).toEqual([49]);
    const verses=parseSourceTextByVerse("fixture.docx");
    expect(verses.map(v=>v.continuationParagraphIndices)).toEqual([[3],undefined,[6],[8]]);
    expect(verses.filter(v=>v.verse!==50).map((v,i)=>v.text.endsWith([crowd,reply,closing][i]!))).toEqual([true,true,true]);
  });
  it("distinguishes Mark 9 verse parts, bracketed readings and the English quotation in 48",()=>{
    source(["MARKUS 9","Healing","(Luk. 9:37-43a)","14Tirigi","Teaching","(Luk. 9:43b-45)","30Yesus","43Gino. [44Ei.] 45Gino.","[46Ei.] 47And 48‘where’"]);
    expect(parseSourceHeadings("fixture.docx").map(h=>h.verseStart)).toEqual([14,30]);
    expect(parseSourceTextByVerse("fixture.docx").map(v=>[v.verse,v.text])).toEqual([
      [14,"Tirigi"],[30,"Yesus"],[43,"Gino."],[44,"[Ei.]"],[45,"Gino."],[46,"[Ei.]"],[47,"And"],[48,"‘where’"]
    ]);
    const project={language:"hatam",book:"mark",chapter:9};
    expect([43,44,45,46,47,48].filter(v=>sourceOnlyVerse(project,v))).toEqual([44,46]);
    expect(sourceOnlyVerse({...project,language:"nepali"},44)).toBe(false);
  });
  it("keeps the four standalone Mark 8 replies with their questions and out of headings",()=>{
    const replies = [
      [5, "Lene ibuhup “Nindak muhwindacan.”"],
      [19, "Ibuhup “Nuut simnaibrimigcan.”"],
      [20, "Ibuhup “Nuut muhwindacan.”"],
      [29, "Petrus simbot kep “Nani ne Nibou Ndig di teu tungwatu nya biyai niyaijo nijep biyok ri!”"]
    ] as const;
    const lines = ["MARKUS 8", "Heading", "5Question “pig i?”", replies[0][1], "6Next.",
      "19Question “pig i?”", replies[1][1], "20“pig i?”", replies[2][1], "21Next.",
      "29Question “tou rin i?”", replies[3][1], "30Next."];
    source(lines);
    const verses = parseSourceTextByVerse("fixture.docx");
    const groups = parseSourceText("fixture.docx","mark",8);
    for (const [number, reply] of replies) {
      const verse = verses.find(v => v.verse === number)!;
      expect(verse.text.endsWith(" " + reply)).toBe(true);
      expect(verse.continuationParagraphIndices).toEqual([lines.indexOf(reply)]);
      expect(groups.map(g => g.text).join(" ").split(reply)).toHaveLength(2);
    }
    expect(parseSourceHeadings("fixture.docx")).toEqual([{headingText:"Heading",parallelRefs:null,verseStart:5}]);
  });
  it("does not infer replies across missing verses or from a quoted heading",()=>{
    source(["MARKUS 8","5“Question?”","Ibuhup “Answer.”","7“Next?”","“Heading”","8Words."]);
    expect(parseSourceTextByVerse("fixture.docx").map(v=>v.text)).toEqual(["“Question?”","“Next?”","Words."]);
  });
  it("recognizes Nepali verse starts without splitting a quantity within the verse",()=>{
    source(["मर्कूस ७","1 उहाँहरू 40 दिन","3 (फरिसी र सबै यहूदी","16 यदि कुनै मानिससित"]);
    expect(parseSourceTextByVerse("fixture.docx").map(v=>[v.verse,v.text]))
      .toEqual([[1,"उहाँहरू 40 दिन"],[3,"(फरिसी र सबै यहूदी"],[16,"यदि कुनै मानिससित"]]);
  });
  it("keeps parenthetical verse openings and numbered poetry across paragraphs",()=>{
    source(["Mark 7","2They saw. 3(For the people) 6He said, “As written,","“‘First line,","second line;","7 in the next line,","last line.’","8 Continue.”","Another heading","9Next verse."]);
    const verses=parseSourceTextByVerse("fixture.docx");
    expect(verses.map(v=>v.verse)).toEqual([2,3,6,7,8,9]);
    expect(verses[1]?.text).toBe("(For the people)");
    expect(verses[2]).toMatchObject({text:"He said, “As written, “‘First line, second line;",continuationParagraphIndices:[2,3]});
    expect(verses[3]).toMatchObject({text:"in the next line, last line.’",continuationParagraphIndices:[5]});
    expect(verses[4]?.text).toBe("Continue.”");
  });
  it("retains a reply before the next verse marker in the next paragraph",()=>{
    source(["MARKUS 5","A supplied heading","(Mat. 8:28-34)","9Lene Yesus hig ser noni “Anyeng tou i?”","No dima buhup “Dinyeng Nimpung Gom lewo nimang bibor!” 10Noni hara ser Yesus ninno."]);
    expect(parseSourceTextByVerse("fixture.docx")).toEqual([
      {verse:9,text:"Lene Yesus hig ser noni “Anyeng tou i?” No dima buhup “Dinyeng Nimpung Gom lewo nimang bibor!”",paragraphIndex:3,continuationParagraphIndices:[4]},
      {verse:10,text:"Noni hara ser Yesus ninno.",paragraphIndex:4}
    ]);
    expect(parseSourceHeadings("fixture.docx")).toEqual([{headingText:"A supplied heading",parallelRefs:"Mat. 8:28-34",verseStart:9}]);
    expect(parseSourceText("fixture.docx","mark",5).map(g=>g.text).join(" ")).toContain("No dima buhup “Dinyeng Nimpung Gom lewo nimang bibor!”");
  });
  it("does not attach section headings or an unrelated prefix across a verse gap",()=>{
    source(["MARKUS 5","1First supplied words.","A new heading","A preface 3Third supplied words."]);
    expect(parseSourceTextByVerse("fixture.docx").map(v=>v.text)).toEqual(["First supplied words.","Third supplied words."]);
  });
  it("keeps ordinary inline verse divisions and published reference lines unchanged",()=>{
    source(["MARKUS 5","Heading","(Mat. 8:28-34; Luk. 8:26-39)","1First supplied words. 2Second supplied words."]);
    expect(parseSourceTextByVerse("fixture.docx")).toEqual([{verse:1,text:"First supplied words.",paragraphIndex:3},{verse:2,text:"Second supplied words.",paragraphIndex:3}]);
  });
});

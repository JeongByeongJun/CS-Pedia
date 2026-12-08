import { fetchOpenAlexWorksCounts } from "./sources/openalex";
import { countByYear, loadDblpDumpPapers } from "./sources/dblp-dump";
import { extractKeywords } from "./keywords";
import {
  getConferenceSlugsAndIds,
  upsertAcceptanceRates,
  upsertKeywordTrends,
} from "./supabase-writer";

async function run() {
  console.log("Starting data pipeline...\n");

  const conferences = await getConferenceSlugsAndIds();
  console.log(`Found ${conferences.size} conferences in DB\n`);

  // One pass over the DBLP XML dump feeds both phases (the search API is bot-walled).
  const dblpKeys = [...conferences.values()].map((c) => c.dblpKey).filter((k): k is string => !!k);
  const dumpPapers = await loadDblpDumpPapers(dblpKeys, 2020);

  const newRates: {
    conference_id: string;
    year: number;
    accepted: number | null;
    rate: number | null;
    notes: string | null;
  }[] = [];

  let processed = 0;
  const total = conferences.size;

  for (const [slug, conf] of conferences) {
    processed++;
    if (!conf.dblpKey) continue;

    console.log(
      `[${processed}/${total}] ${slug} (DBLP: ${conf.dblpKey})...`,
    );

    // Paper counts from the DBLP dump
    const dblpData = [...countByYear(dumpPapers.get(conf.dblpKey) ?? [])].map(
      ([year, numberOfPapers]) => ({ year, numberOfPapers }),
    );

    // Fetch from OpenAlex
    const oaData = await fetchOpenAlexWorksCounts(conf.nameEn);

    // Merge: prefer DBLP for paper counts, supplement with OpenAlex
    const yearData = new Map<number, number>();
    for (const d of oaData) {
      yearData.set(d.year, d.worksCount);
    }
    for (const d of dblpData) {
      yearData.set(d.year, d.numberOfPapers); // DBLP overrides
    }

    for (const [year, accepted] of yearData) {
      if (year < 2020) continue; // Only recent data
      newRates.push({
        conference_id: conf.id,
        year,
        accepted,
        rate: null, // Can't calculate without submission count
        notes: "pipeline:dblp+openalex",
      });
    }

    if (dblpData.length > 0 || oaData.length > 0) {
      console.log(
        `  → DBLP: ${dblpData.length} years, OpenAlex: ${oaData.length} years`,
      );
    }
  }

  // Write to Supabase
  if (newRates.length > 0) {
    console.log(`\nUpserting ${newRates.length} acceptance rate entries...`);
    const count = await upsertAcceptanceRates(newRates);
    console.log(`  → Upserted ${count} entries`);
  } else {
    console.log("\nNo new data to upsert.");
  }

  // ── Phase 2: Keyword Trends from DBLP paper titles ──
  console.log("\n── Phase 2: Keyword Trends ──");

  let kwProcessed = 0;
  let kwTotal = 0;

  for (const [slug, conf] of conferences) {
    kwProcessed++;
    if (!conf.dblpKey) continue;

    console.log(`[KW ${kwProcessed}/${total}] ${slug}...`);

    const confRows: {
      conference_id: string;
      year: number;
      keyword: string;
      count: number;
    }[] = [];

    const allPapers = dumpPapers.get(conf.dblpKey) ?? [];
    // Group by year
    const papersByYear = new Map<number, typeof allPapers>();
    for (const p of allPapers) {
      if (!papersByYear.has(p.year)) papersByYear.set(p.year, []);
      papersByYear.get(p.year)!.push(p);
    }

    for (const [year, papers] of papersByYear) {
      if (papers.length === 0) continue;

      const kwCounts = new Map<string, number>();
      for (const p of papers) {
        for (const kw of extractKeywords(p.title)) {
          kwCounts.set(kw, (kwCounts.get(kw) ?? 0) + 1);
        }
      }
      for (const [keyword, count] of kwCounts) {
        confRows.push({ conference_id: conf.id, year, keyword, count });
      }
      if (kwCounts.size > 0) {
        console.log(`  → ${year}: ${papers.length} papers, ${kwCounts.size} keywords`);
      }
    }

    // Write per-conference immediately
    if (confRows.length > 0) {
      const n = await upsertKeywordTrends(confRows);
      kwTotal += n;
      console.log(`  → Saved ${n} keyword entries`);
    }
  }

  console.log(`\nTotal keyword entries upserted: ${kwTotal}`);
  if (kwTotal === 0) {
    throw new Error("No keyword entries were upserted — the DBLP source is probably broken");
  }

  console.log("\nPipeline complete!");
}

run().catch((err) => {
  console.error("Pipeline failed:", err);
  process.exit(1);
});

import { loadDblpDumpPapers } from "./sources/dblp-dump";
import { extractKeywords } from "./keywords";
import {
  deleteKeywordTrendsForConference,
  getConferenceSlugsAndIds,
  upsertKeywordTrends,
} from "./supabase-writer";
import { createClient } from "@supabase/supabase-js";

type Options = {
  startFrom: string | null;
  /** Delete a conference's existing keyword rows before writing new ones (after a dictionary change). */
  replace: boolean;
};

function parseArgs(argv: string[]): Options {
  const options: Options = {
    startFrom: null,
    replace: false,
  };

  for (const arg of argv) {
    const [key, value] = arg.split("=");
    if (key === "--start-from" && value) {
      options.startFrom = value;
    }
    if (key === "--replace") {
      options.replace = true;
    }
  }

  return options;
}

async function run() {
  const options = parseArgs(process.argv.slice(2));
  console.log("── Keyword Trends only (DBLP XML dump) ──\n");
  if (options.startFrom) {
    console.log(`Resuming from slug: ${options.startFrom}\n`);
  }
  if (options.replace) {
    console.log("Replace mode: existing keyword rows are deleted per conference before writing\n");
  }

  const conferences = await getConferenceSlugsAndIds();
  console.log(`Found ${conferences.size} conferences in DB\n`);

  // Get conference end dates to filter out future conferences
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );
  const { data: deadlineData } = await supabase
    .from("deadlines")
    .select("conference_id, year, conference_end");

  // Build map: conference_id → Set of years whose conference has ended
  const endedYears = new Map<string, Set<number>>();
  const today = new Date().toISOString().split("T")[0];
  for (const d of deadlineData ?? []) {
    if (d.conference_end && d.conference_end < today) {
      if (!endedYears.has(d.conference_id)) endedYears.set(d.conference_id, new Set());
      endedYears.get(d.conference_id)!.add(d.year);
    }
  }

  const dblpKeys = [...conferences.values()].map((c) => c.dblpKey).filter((k): k is string => !!k);
  const dumpPapers = await loadDblpDumpPapers(dblpKeys, 2020);

  let kwProcessed = 0;
  let kwTotal = 0;
  let started = !options.startFrom;
  const total = conferences.size;

  for (const [slug, conf] of conferences) {
    kwProcessed++;
    if (!started) {
      if (slug !== options.startFrom) {
        console.log(`[KW ${kwProcessed}/${total}] ${slug}: skipped before resume point`);
        continue;
      }
      started = true;
    }

    if (!conf.dblpKey) continue;

    console.log(`[KW ${kwProcessed}/${total}] ${slug}...`);

    const allPapers = dumpPapers.get(conf.dblpKey) ?? [];
    if (allPapers.length === 0) continue;

    // Group by year
    const papersByYear = new Map<number, typeof allPapers>();
    for (const p of allPapers) {
      if (!papersByYear.has(p.year)) papersByYear.set(p.year, []);
      papersByYear.get(p.year)!.push(p);
    }

    const confRows: {
      conference_id: string;
      year: number;
      keyword: string;
      count: number;
    }[] = [];

    for (const [year, papers] of papersByYear) {
      // Skip years where the conference hasn't ended yet
      const ended = endedYears.get(conf.id);
      if (year >= new Date().getFullYear() && (!ended || !ended.has(year))) {
        console.log(`  → ${year}: skipped (conference not ended)`);
        continue;
      }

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

    if (confRows.length > 0) {
      // Only replace when there is something to write, so a source hiccup never empties a conference.
      if (options.replace) await deleteKeywordTrendsForConference(conf.id);
      const n = await upsertKeywordTrends(confRows);
      kwTotal += n;
      console.log(`  → Saved ${n} keyword entries`);
    }
  }

  if (!started && options.startFrom) {
    throw new Error(`Resume slug not found: ${options.startFrom}`);
  }

  console.log(`\nTotal keyword entries upserted: ${kwTotal}`);
  if (kwTotal === 0) {
    throw new Error("No keyword entries were upserted — the DBLP source is probably broken");
  }
  console.log("Done!");
}

run().catch((err) => {
  console.error("Keywords pipeline failed:", err);
  process.exit(1);
});

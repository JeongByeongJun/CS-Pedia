import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
import { createGunzip } from "node:zlib";

/**
 * Reads DBLP's official full XML dump (https://dblp.org/xml/dblp.xml.gz) as a
 * stream and collects `inproceedings` titles for the requested venues.
 *
 * Why the dump instead of the search API: since ~Nov 2026 the DBLP search API
 * answers automated clients with a bot-check page (HTTP 202 + HTML), so every
 * API call failed silently. The dump is the distribution DBLP offers for bulk
 * use. It is ~1.1 GB gzipped (~5 GB XML) and is never written to disk.
 */

const DUMP_URL = "https://dblp.org/xml/dblp.xml.gz";
const DTD_URL = "https://dblp.org/xml/dblp.dtd";

/**
 * Conferences whose papers DBLP files under a journal. The search API's
 * `stream:conf/x:` query used to include these; the dump has no such link, so
 * map them by journal and, where the journal is shared, by issue number.
 */
const JOURNAL_VENUES: Array<{ journal: string; venue: string; number?: RegExp }> = [
  { journal: "journals/pacmpl", venue: "conf/popl", number: /^POPL$/ },
  { journal: "journals/pacmpl", venue: "conf/pldi", number: /^PLDI$/ },
  { journal: "journals/pacmpl", venue: "conf/oopsla", number: /^OOPSLA\d?$/ },
  { journal: "journals/pacmpl", venue: "conf/icfp", number: /^ICFP$/ },
  { journal: "journals/pacmhci", venue: "conf/cscw", number: /^CSCW\d?$/ },
  { journal: "journals/pacmnet", venue: "conf/conext", number: /^CoNEXT\d?$/ },
  { journal: "journals/pacmmod", venue: "conf/sigmod" },
  { journal: "journals/pvldb", venue: "conf/vldb" },
  { journal: "journals/imwut", venue: "conf/ubicomp" },
  { journal: "journals/pomacs", venue: "conf/sigmetrics" },
  { journal: "journals/bioinformatics", venue: "conf/ismb", number: /^Supplement[-_]1$/ },
  // Computer Graphics Forum issue numbers are fixed per event.
  { journal: "journals/cgf", venue: "conf/eurographics", number: /^2$/ },
  { journal: "journals/cgf", venue: "conf/rt", number: /^4$/ },
  { journal: "journals/cgf", venue: "conf/sgp", number: /^5$/ },
  { journal: "journals/cgf", venue: "conf/pg", number: /^7$/ },
];

export interface DumpPaper {
  title: string;
  year: number;
}

/** Named character entities declared in dblp.dtd, e.g. `&uuml;` → "ü". */
async function loadEntities(): Promise<Map<string, string>> {
  const res = await fetch(DTD_URL, { signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(`dblp.dtd fetch failed (HTTP ${res.status})`);
  const dtd = await res.text();
  const map = new Map<string, string>([
    ["amp", "&"], ["lt", "<"], ["gt", ">"], ["quot", '"'], ["apos", "'"],
  ]);
  for (const m of dtd.matchAll(/<!ENTITY\s+(\w+)\s+"&#(\d+);"\s*>/g)) {
    map.set(m[1], String.fromCodePoint(parseInt(m[2], 10)));
  }
  return map;
}

function decode(text: string, entities: Map<string, string>): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (whole, name: string) => {
    if (name[0] === "#") {
      const code = name[1] === "x" || name[1] === "X" ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : whole;
    }
    return entities.get(name) ?? whole;
  });
}

/**
 * Streams the dump once and returns papers per venue key (e.g. "conf/cvpr")
 * from `fromYear` onward. A record belongs to venue V when its key is
 * "V/<id>", matching what the DBLP `stream:V:` search returned.
 */
export async function loadDblpDumpPapers(
  venueKeys: Iterable<string>,
  fromYear: number,
): Promise<Map<string, DumpPaper[]>> {
  const wanted = new Set(venueKeys);
  const out = new Map<string, DumpPaper[]>([...wanted].map((k) => [k, []]));
  const entities = await loadEntities();

  // DBLP_DUMP_FILE lets a local copy of dblp.xml.gz stand in for the download (testing).
  const localFile = process.env.DBLP_DUMP_FILE;
  let source: NodeJS.ReadableStream;
  if (localFile) {
    source = createReadStream(localFile);
  } else {
    const res = await fetch(DUMP_URL, { signal: AbortSignal.timeout(60 * 60 * 1000) });
    if (!res.ok || !res.body) throw new Error(`DBLP dump fetch failed (HTTP ${res.status})`);
    const type = res.headers.get("content-type") ?? "";
    if (!type.includes("gzip")) {
      // A bot-check page would come back as text/html — fail loudly.
      throw new Error(`DBLP dump returned unexpected content-type: ${type}`);
    }
    source = Readable.fromWeb(res.body as import("node:stream/web").ReadableStream);
  }

  const journalRules = JOURNAL_VENUES.filter((r) => wanted.has(r.venue));
  const journals = new Set(journalRules.map((r) => r.journal));
  const started = Date.now();
  let buf = "";
  let records = 0;
  let kept = 0;

  const stream = source.pipe(createGunzip());
  for await (const chunk of stream) {
    // The dump is ISO-8859-1; non-ASCII characters are mostly entities.
    buf += (chunk as Buffer).toString("latin1");
    let pos = 0;
    for (;;) {
      // Next <inproceedings ...> or <article ...> record, whichever comes first.
      const si = buf.indexOf("<inproceedings ", pos);
      const sa = buf.indexOf("<article ", pos);
      const s = si < 0 ? sa : sa < 0 ? si : Math.min(si, sa);
      if (s < 0) {
        // Keep a short tail in case an opening tag is split across chunks.
        buf = buf.slice(Math.max(pos, buf.length - 16));
        break;
      }
      const close = s === si ? "</inproceedings>" : "</article>";
      const e = buf.indexOf(close, s);
      if (e < 0) {
        buf = buf.slice(s);
        break;
      }
      const isArticle = s !== si;
      if (!isArticle) records++;
      const rec = buf.slice(s, e);
      pos = e + close.length;

      const key = /\bkey="([^"]+)"/.exec(rec)?.[1];
      if (!key) continue;
      const prefix = key.slice(0, key.lastIndexOf("/"));
      let venue: string | undefined;
      if (!isArticle) {
        venue = prefix;
      } else if (journals.has(prefix)) {
        const number = /<number>([^<]*)<\/number>/.exec(rec)?.[1] ?? "";
        venue = journalRules.find((r) => r.journal === prefix && (!r.number || r.number.test(number)))?.venue;
      }
      const list = venue ? out.get(venue) : undefined;
      if (!list) continue;

      const year = parseInt(/<year>(\d{4})<\/year>/.exec(rec)?.[1] ?? "", 10);
      if (!Number.isFinite(year) || year < fromYear) continue;
      const rawTitle = /<title>([\s\S]*?)<\/title>/.exec(rec)?.[1];
      if (!rawTitle) continue;
      const title = decode(rawTitle.replace(/<[^>]+>/g, ""), entities).replace(/\s+/g, " ").trim().replace(/\.$/, "");
      if (!title) continue;
      list.push({ title, year });
      kept++;
    }
  }

  const secs = Math.round((Date.now() - started) / 1000);
  console.log(`DBLP dump: scanned ${records.toLocaleString()} inproceedings in ${secs}s, kept ${kept.toLocaleString()} for ${wanted.size} venues`);
  if (records < 1_000_000) {
    throw new Error(`DBLP dump looks truncated: only ${records} inproceedings records`);
  }
  return out;
}

/** Per-year paper counts derived from the dump (replaces the blocked API count query). */
export function countByYear(papers: DumpPaper[]): Map<number, number> {
  const counts = new Map<number, number>();
  for (const p of papers) counts.set(p.year, (counts.get(p.year) ?? 0) + 1);
  return counts;
}

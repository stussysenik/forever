/**
 * Downloads cover art for everything in src/lib/data/library.ts into
 * static/covers/ — run it once after adding a title:
 *
 *   bun scripts/fetch-covers.ts
 *
 * Sources (both keyless, no accounts):
 * - Books: Open Library covers by ISBN. `?default=false` turns their
 *   1×1-pixel "no cover" placeholder into an honest 404 we can detect.
 * - Films: iTunes Search API → artworkUrl100, with the size token in the
 *   URL swapped up to 600×900 (Apple's image server renders any size).
 *
 * Idempotent: existing files are skipped, so re-running only fetches new
 * titles. Failures are reported, not fatal — the site renders a typographic
 * spine for any item whose cover file is missing.
 */
import { writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { allBooks, allFilms, coverPath } from '../src/lib/data/library';
import type { LibraryItem } from '../src/lib/data/library';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const outDir = join(root, 'static/covers');
mkdirSync(outDir, { recursive: true });

function dest(item: LibraryItem): string {
	return join(root, 'static', coverPath(item));
}

async function save(item: LibraryItem, url: string): Promise<boolean> {
	const res = await fetch(url);
	if (!res.ok) return false;
	const bytes = new Uint8Array(await res.arrayBuffer());
	// Open Library sometimes 200s a tiny placeholder; anything under 2KB
	// is not a real cover.
	if (bytes.length < 2048) return false;
	writeFileSync(dest(item), bytes);
	return true;
}

async function fetchBook(item: LibraryItem): Promise<boolean> {
	if (!item.isbn) return false;
	return save(item, `https://covers.openlibrary.org/b/isbn/${item.isbn}-L.jpg?default=false`);
}

async function fetchFilm(item: LibraryItem): Promise<boolean> {
	const term = encodeURIComponent(item.search ?? item.title);

	// First choice: iTunes movie artwork (large, clean poster crops).
	const res = await fetch(`https://itunes.apple.com/search?term=${term}&media=movie&limit=1`);
	if (res.ok) {
		const json = (await res.json()) as { results?: { artworkUrl100?: string }[] };
		const art = json.results?.[0]?.artworkUrl100;
		if (art && (await save(item, art.replace('100x100bb', '600x900bb')))) return true;
	}

	// Fallback: the film's Wikipedia page image. `pilicense=any` is the key —
	// posters are non-free media, which the default (free-only) query hides.
	const wiki = await fetch(
		`https://en.wikipedia.org/w/api.php?action=query&titles=${term}&prop=pageimages&format=json&pithumbsize=600&pilicense=any&redirects=1`
	);
	if (!wiki.ok) return false;
	const data = (await wiki.json()) as {
		query?: { pages?: Record<string, { thumbnail?: { source?: string } }> };
	};
	const src = Object.values(data.query?.pages ?? {})[0]?.thumbnail?.source;
	return src ? save(item, src) : false;
}

let ok = 0;
const failed: string[] = [];

for (const [items, fetcher] of [
	[allBooks, fetchBook],
	[allFilms, fetchFilm]
] as const) {
	for (const item of items) {
		if (existsSync(dest(item))) {
			ok++;
			continue;
		}
		const got = await fetcher(item).catch(() => false);
		if (got) {
			ok++;
			console.log(`✔ ${item.title}`);
		} else {
			failed.push(item.title);
			console.warn(`✗ ${item.title} — no cover found (renders as spine)`);
		}
	}
}

console.log(`\n${ok} covers in place${failed.length ? `, ${failed.length} missing` : ''}.`);

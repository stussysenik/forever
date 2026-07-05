// EXPERIMENTAL PROTOTYPE load — OpenSpec change 001. Not linked from nav.
// Safe to delete with src/routes/works/lab/.
//
// Resolves the work for the [slug] detail page; 404s on an unknown slug so the
// shareable URLs behave like real pages.
import { error } from "@sveltejs/kit";
import { works } from "$lib/data/works";
import type { PageLoad } from "./$types";

export const load: PageLoad = ({ params }) => {
    const work = works.find((w) => w.slug === params.slug);
    if (!work) throw error(404, `Unknown work: ${params.slug}`);
    return { work };
};

import { client, sanityFetchOptions } from '@/sanity/lib/client';
import { skillLogosQuery } from '@/sanity/queries';

// Built once and kept like the pages: the publish webhook expires the
// `sanity` tag, and the same ~4h40 fallback applies.
export const revalidate = 16800;

/**
 * Every skill's logo, keyed by skill id. The home's skills section asks for
 * this after the page has loaded, so the deck's SVG source (about 110 KB)
 * stays out of the home's HTML.
 */
export async function GET() {
  const skills = await client.fetch(skillLogosQuery, {}, sanityFetchOptions);
  const logos: Record<string, string> = {};
  for (const skill of skills) {
    if (skill.svgCode) logos[skill._id] = skill.svgCode;
  }
  return Response.json(logos);
}

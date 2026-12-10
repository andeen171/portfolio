import { revalidateTag } from 'next/cache';
import type { NextRequest } from 'next/server';
import { parseBody } from 'next-sanity/webhook';
import { env } from '@/env.mjs';
import { SANITY_TAG } from '@/sanity/lib/client';

/**
 * Sanity's publish webhook lands here. Any published change expires every
 * Sanity fetch at once: the site is small, and most documents (profile,
 * skills) show up on several pages anyway.
 */
export async function POST(req: NextRequest) {
  const secret = env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return new Response('Revalidation is not configured', { status: 500 });
  }

  try {
    // Waits a moment for the Content Lake to settle, so the refetch that the
    // expiry triggers reads the new content rather than the old.
    const { isValidSignature, body } = await parseBody<{ _type?: string }>(req, secret, true);
    if (!isValidSignature) {
      return new Response('Invalid signature', { status: 401 });
    }

    revalidateTag(SANITY_TAG, { expire: 0 });
    return Response.json({ revalidated: true, type: body?._type ?? null, now: Date.now() });
  } catch (error) {
    console.error('Sanity revalidation failed', error);
    return new Response('Bad request', { status: 400 });
  }
}

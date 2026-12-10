import { createClient } from 'next-sanity';

import { apiVersion, dataset, projectId } from '../env';

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  // Pages are cached by Next (ISR) and refreshed on demand by the publish
  // webhook, so the API CDN would only add a second, staler cache in front.
  useCdn: false,
});

/** Every Sanity fetch carries this tag; /api/revalidate expires it on publish. */
export const SANITY_TAG = 'sanity';

/**
 * Cache options for every Sanity fetch: refreshed as soon as content is
 * published (webhook), and every ~4h40 anyway in case a webhook is missed.
 */
export const sanityFetchOptions = { next: { revalidate: 16800, tags: [SANITY_TAG] } };

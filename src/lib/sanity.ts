/**
 * Optional Sanity connection.
 *
 * If PUBLIC_SANITY_PROJECT_ID is empty (no .env yet), `sanity` is null and
 * `fetchSanity` returns the fallback, so the site still builds and runs.
 * Queries run at build time (and on each request in `npm run dev`).
 */
import { createClient, type SanityClient } from '@sanity/client';

const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID;
const dataset = import.meta.env.PUBLIC_SANITY_DATASET || 'production';
const token = import.meta.env.SANITY_API_READ_TOKEN;

export const sanity: SanityClient | null = projectId
  ? createClient({
      projectId,
      dataset,
      apiVersion: '2026-12-01',
      useCdn: !token,
      token: token || undefined,
    })
  : null;

export async function fetchSanity<T>(
  query: string,
  params: Record<string, unknown> = {},
  fallback: T,
): Promise<T> {
  if (!sanity) return fallback;
  try {
    return await sanity.fetch<T>(query, params);
  } catch (err) {
    console.warn('[sanity] query failed, using fallback:', (err as Error).message);
    return fallback;
  }
}

export type Project = {
  _id: string;
  title: string;
  slug: string;
  year?: number;
  summary?: string;
};

export const projectsQuery = `*[_type == "project"] | order(year desc, _createdAt desc) {
  _id, title, "slug": slug.current, year, summary
}`;

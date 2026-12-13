/**
 * Optional Sanity connection.
 *
 * Project 5w89bi5i, dataset production (public, so no token is needed).
 * If a query fails (offline, wrong ID), `fetchSanity` returns the fallback, so the site still runs.
 * Queries run at build time (and on each request in `npm run dev`).
 */
import { createClient, type SanityClient } from '@sanity/client';

// The project ID is public (it's in every API URL), so it's fine to have it here as a default.
const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID || '5w89bi5i';
const dataset = import.meta.env.PUBLIC_SANITY_DATASET || 'production';
const token = import.meta.env.SANITY_API_READ_TOKEN;

export const sanity: SanityClient | null = projectId
  ? createClient({
      projectId,
      dataset,
      apiVersion: '2026-12-01',
      useCdn: !token && import.meta.env.PROD, // fresh data while developing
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

// Homepage listing: just title and image for now.
export type ListedProject = {
  _id: string;
  title: string;
  slug?: string;
  image?: string;
};

// Sorted by the "Order" field (lower first), then oldest first.
// The image URL asks Sanity's free image CDN for a web-sized version.
export const listingQuery = `*[_type == "project" && defined(title)] | order(coalesce(order, 9999) asc, _createdAt asc) {
  _id, title, "slug": slug.current, "image": cover.asset->url + "?w=1600&auto=format"
}`;

// Project page: everything the page shows, straight from Sanity.
export type PageMedia = { _key: string; type: 'image' | 'video'; url: string; alt?: string };
type Caption = { _key: string; children?: { text?: string }[] }[];
type PageImage = { url: string; alt?: string };
export type PageBlock =
  // Portable text captions; the page turns each paragraph into a <p>.
  | { _key: string; _type: 'mediaBlock'; media?: PageMedia[]; caption?: Caption }
  | {
      _key: string;
      _type: 'carousel';
      images?: PageImage[];
      transition?: 'slide' | 'fade';
      autoplay?: boolean;
      interval?: number;
      arrows?: boolean;
      caption?: Caption;
    }
  | { _key: string; _type: 'beforeAfter'; before?: PageImage; after?: PageImage; start?: number; caption?: Caption }
  | {
      _key: string;
      _type: 'marquee';
      images?: PageImage[];
      text?: string;
      direction?: 'ltr' | 'rtl';
      speed?: number;
      caption?: Caption;
    };
export type ProjectPage = {
  _id: string;
  title: string;
  slug: string;
  intro?: string;
  hero?: { image?: string; video?: string };
  blocks?: PageBlock[];
};

export const projectPagesQuery = `*[_type == "project" && defined(slug.current)] {
  _id, title, "slug": slug.current, intro,
  hero { "image": image.asset->url, "video": video.asset->url },
  blocks[] {
    _key, _type, caption,
    _type == "mediaBlock" => {
      media[] {
        _key,
        "type": select(_type == "video" => "video", "image"),
        "url": asset->url,
        alt
      }
    },
    _type == "carousel" => { "images": images[] { "url": asset->url, alt }, transition, autoplay, interval, arrows },
    _type == "beforeAfter" => {
      "before": before { "url": asset->url, alt },
      "after": after { "url": asset->url, alt },
      start
    },
    _type == "marquee" => { "images": images[] { "url": asset->url, alt }, text, direction, speed }
  }
}`;

// Sanity's image CDN: ask for a web-sized version (SVGs are left alone).
export const imageUrl = (url: string, width = 2400) =>
  url.endsWith('.svg') ? url : `${url}?w=${width}&auto=format`;

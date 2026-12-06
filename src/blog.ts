// ABOUTME: The Centrex articles of one language, newest first, and the route entries built from them.
// ABOUTME: An article's slug is its file name, the same in both languages: /centrex/blog/<slug>/.
import { type CollectionEntry, getCollection } from "astro:content";
import type { Lang } from "./i18n.ts";

export type BlogPost = CollectionEntry<"blog">;

function langFolder(post: BlogPost): string {
  return post.id.split("/")[0] ?? "";
}

/** The file name of an article without its language folder: "es/create-queue-with-claude" is "create-queue-with-claude". */
export function postSlug(post: BlogPost): string {
  return post.id.split("/").slice(1).join("/");
}

export async function postsIn(lang: Lang): Promise<BlogPost[]> {
  const posts = await getCollection("blog", (post) => langFolder(post) === lang);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** Route entries for an article route file. */
export async function postRoutes(lang: Lang) {
  const posts = await postsIn(lang);
  return posts.map((post) => ({ params: { slug: postSlug(post) }, props: { post } }));
}

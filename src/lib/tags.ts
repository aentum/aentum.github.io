import { getCollection } from 'astro:content';

/** Returns all unique tags across both blog and projects collections */
export async function getAllTags(): Promise<string[]> {
  const [posts, projects] = await Promise.all([
    getCollection('blog', ({ data }) => !data.draft),
    getCollection('projects'),
  ]);

  const tags = new Set<string>();
  for (const entry of [...posts, ...projects]) {
    for (const tag of entry.data.tags) {
      tags.add(tag);
    }
  }
  return Array.from(tags).sort();
}

/** Returns all posts for a given tag (non-draft only) */
export async function getPostsByTag(tag: string) {
  return getCollection('blog', ({ data }) =>
    !data.draft && data.tags.includes(tag)
  );
}

/** Returns all projects for a given tag */
export async function getProjectsByTag(tag: string) {
  return getCollection('projects', ({ data }) => data.tags.includes(tag));
}

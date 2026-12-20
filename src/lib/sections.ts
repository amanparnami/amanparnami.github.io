// The site's structure: which sections exist and where they live.
// Words shown to visitors come from src/content/pages/, not from here.
export const navOrder = ['about', 'work', 'research', 'play', 'blog'] as const;
export type SectionId = (typeof navOrder)[number];

// Sections that share the same list-and-entry pages. Blog has its own,
// because it also has tags and a feed.
export const simpleSections = ['work', 'research', 'play'] as const;

export function sectionPath(id: SectionId) {
  return id === 'about' ? '/' : `/${id}/`;
}

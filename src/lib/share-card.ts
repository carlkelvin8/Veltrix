/**
 * Text for the share image each case study gets (src/app/work/[slug]/opengraph-image.tsx).
 * Pure functions, no imports, so the tests run them under plain Node.
 */

/** Alt text for a case study's share image. */
export function shareAlt(project: { title: string; category: string }, studio = "IzipCore"): string {
  const kind = project.category.charAt(0).toLowerCase() + project.category.slice(1);
  return `${project.title} case study by ${studio}: ${kind}.`;
}

/**
 * Shortens text to at most `max` characters, cutting at a word boundary and ending with "…",
 * so a long summary never spills off the image.
 */
export function fitText(text: string, max: number): string {
  const clean = text.trim().replace(/\s+/g, " ");
  if (clean.length <= max) return clean;
  const room = clean.slice(0, max - 1);
  // If the cut lands right before a space, the last word is whole and stays.
  const endsOnWord = clean[max - 1] === " ";
  const lastSpace = room.lastIndexOf(" ");
  const cut = endsOnWord || lastSpace <= 0 ? room : room.slice(0, lastSpace);
  return `${cut.replace(/[\s,;:.\-–—]+$/, "")}…`;
}

export function extractHashtags(text = '') {
  const matches = text.match(/#([\p{L}0-9_]+)/gu) || [];
  return Array.from(new Set(matches.map((m) => m.slice(1).toLowerCase())));
}
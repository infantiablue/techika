export const trashRetention = 30 * 24 * 60 * 60 * 1000;
export const articleTrashDirectory = "src/blog/trash";

export function articleTrashEntry(path) {
  const match = /^src\/blog\/trash\/(published|draft|local)\/(\d{4}-\d{2}-\d{2})\/(\d{13})-([a-zA-Z0-9_-]+)\.(md|deleted)$/.exec(path);
  if (!match) return null;
  const [, origin, date, timestamp, slug, extension] = match;
  return { slug, origin, date, trashedAt: Number(timestamp), purged: extension === "deleted" };
}

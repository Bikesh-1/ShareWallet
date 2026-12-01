/**
 * Request bodies are untrusted. Passing a non-string into a Prisma `where`
 * lets a caller supply filter objects (or `undefined`) and match other rows.
 */
export function parseCustomerId(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const id = value.trim();
  // Older accounts have shorter IDs than current ones, so allow a range.
  return /^SW[A-Z0-9]{1,16}$/.test(id) ? id : null;
}

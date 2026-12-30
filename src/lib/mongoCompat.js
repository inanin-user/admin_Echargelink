/**
 * Make MySQL rows look like the old Mongo documents for client components and JSON responses.
 * - rows become plain objects (mysql2 RowDataPacket is rejected by Next.js)
 * - `id` is copied to `_id` (`id` stays too)
 * - Date becomes an ISO string, like Mongo's JSON output
 * @template T
 * @param {T} value
 * @returns {any}
 */
export function toClient(value) {
  if (Array.isArray(value)) return value.map(toClient);
  if (value instanceof Date) return value.toISOString();
  if (typeof Buffer !== "undefined" && Buffer.isBuffer(value)) return value.toString("base64");
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = toClient(v);
    if ("id" in out && !("_id" in out)) out._id = out.id;
    return out;
  }
  return value;
}
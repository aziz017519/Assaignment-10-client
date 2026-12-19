/**
 * Defensive normalisers that turn whatever shape the stats endpoints return
 * into the series our recharts components expect. Multiple envelope shapes
 * are accepted so the charts keep working as the API evolves.
 */

type Row = Record<string, unknown>;

function asRows(payload: unknown): Row[] {
  if (Array.isArray(payload)) return payload as Row[];
  if (payload && typeof payload === "object") {
    const body = payload as Row;
    const list = (body.data ?? body.items ?? body.results ?? body.rows) as
      | unknown[]
      | undefined;
    if (Array.isArray(list)) return list as Row[];
  }
  return [];
}

function firstNumber(row: Row, keys: string[]): number {
  for (const key of keys) {
    const value = Number(row[key]);
    if (Number.isFinite(value)) return value;
  }
  return 0;
}

function firstString(row: Row, keys: string[]): string {
  for (const key of keys) {
    const value = row[key];
    if (typeof value === "string" && value) return value;
    if (typeof value === "number") return String(value);
  }
  return "";
}

/** `[{ month: "Jan", revenue: 1200 }]` or `{ data: [...] }` → chart points. */
export function toRevenueSeries(payload: unknown) {
  return asRows(payload)
    .map((row) => ({
      label: firstString(row, ["month", "label", "name", "_id", "period"]),
      value: firstNumber(row, ["revenue", "total", "amount", "value", "income"]),
    }))
    .filter((point) => point.label);
}

/** `[{ status, count }]`, `[{ _id, total }]` or `{ Pending: 3 }` → donut slices. */
export function toStatusSlices(payload: unknown): {
  name: string;
  value: number;
}[] {
  const rows = asRows(payload);
  if (rows.length > 0) {
    return rows
      .map((row) => ({
        name: firstString(row, ["status", "name", "label", "_id"]),
        value: firstNumber(row, ["count", "total", "value", "bookings"]),
      }))
      .filter((slice) => slice.name);
  }

  // Plain map form: { Pending: 3, Confirmed: 5 }
  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    return Object.entries(payload as Row)
      .filter(([, value]) => Number.isFinite(Number(value)))
      .map(([name, value]) => ({ name, value: Number(value) }));
  }

  return [];
}

/** Generic name/value pairs for the bar chart. */
export function toNamedValues(
  payload: unknown,
  nameKeys: string[] = ["name", "packageName", "title", "_id"],
  valueKeys: string[] = ["count", "bookings", "total", "revenue", "value"],
): { name: string; value: number }[] {
  return asRows(payload)
    .map((row) => ({
      name: firstString(row, nameKeys),
      value: firstNumber(row, valueKeys),
    }))
    .filter((item) => item.name);
}

/** Pull the first finite number found under any of the keys. */
export function pickNumber(payload: unknown, keys: string[]): number {
  if (!payload || typeof payload !== "object") return 0;
  return firstNumber(payload as Row, keys);
}

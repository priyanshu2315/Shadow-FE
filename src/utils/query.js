import { PAGE_SIZES } from "../constants/options.js";

export const DEFAULT_LIMIT = 20;

// The API refuses unknown and empty parameters, so only real values are sent.
export const cleanParams = (params) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ""),
  );

// Calls and summaries are always sorted by start time. Their API has a direction, but no sortBy.
export function withoutSortBy(params) {
  const { sortBy: _sortBy, ...others } = params;
  return others;
}

// Reads the list state from the address. Broken values fall back to the defaults.
// config: { sortBy, sortOrder, sortKeys, filters }
export function parseTableQuery(searchParams, { sortBy, sortOrder = "desc", sortKeys = [], filters = [] } = {}) {
  const skip = Number(searchParams.get("skip"));
  const limit = Number(searchParams.get("limit"));
  const wantedSort = searchParams.get("sortBy");
  const wantedOrder = searchParams.get("sortOrder");
  return {
    skip: Number.isInteger(skip) && skip > 0 ? skip : 0,
    limit: PAGE_SIZES.includes(limit) ? limit : DEFAULT_LIMIT,
    sortBy: sortKeys.includes(wantedSort) ? wantedSort : sortBy,
    sortOrder: ["asc", "desc"].includes(wantedOrder) ? wantedOrder : sortOrder,
    ...Object.fromEntries(filters.map((key) => [key, searchParams.get(key) ?? ""])),
  };
}

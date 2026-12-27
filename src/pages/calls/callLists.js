// Settings of the lists of past calls (useTableQuery, ResourceList).
export const CALL_HISTORY_TABLE = {
  sortBy: "startAt",
  sortKeys: ["startAt"],
  sortOrder: "desc",
  filters: ["search", "status", "summaryStatus", "dateFrom", "dateTo"],
};

export const PAST_CALLS = { scope: "past" };

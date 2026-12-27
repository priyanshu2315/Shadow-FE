import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { parseTableQuery } from "../utils/query.js";

// The address is the only place where the state of a list is kept.
// config: { sortBy, sortOrder, sortKeys, filters }. It must not change between renders.
export function useTableQuery(config) {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = useMemo(() => parseTableQuery(searchParams, config), [searchParams, config]);

  const write = useCallback(
    (changes) =>
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          for (const [key, value] of Object.entries(changes)) {
            if (value === "" || value === null || value === undefined || value === 0) next.delete(key);
            else next.set(key, value);
          }
          return next;
        },
        { replace: true, preventScrollReset: true },
      ),
    [setSearchParams],
  );

  const setters = useMemo(() => {
    const filterKeys = config.filters ?? [];
    return {
      setPage: (skip) => write({ skip }),
      setLimit: (limit) => write({ limit, skip: 0 }),
      setSort: (sortBy, sortOrder) => write({ sortBy, sortOrder, skip: 0 }),
      setSearch: (search) => write({ search, skip: 0 }),
      setFilter: (key, value) => write({ [key]: value, skip: 0 }),
      resetAll: () => write({ skip: 0, ...Object.fromEntries(filterKeys.map((key) => [key, ""])) }),
    };
  }, [config, write]);

  const isFiltered = (config.filters ?? []).some((key) => query[key] !== "");
  return { query, isFiltered, ...setters };
}

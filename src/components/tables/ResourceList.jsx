import { useEffect, useMemo } from "react";
import { useDispatch } from "react-redux";
import { useFetch } from "../../hooks/useFetch.js";
import { cleanParams } from "../../utils/query.js";
import { Button } from "../buttons/Button.jsx";
import { EmptyState } from "../feedback/EmptyState.jsx";
import { ErrorState } from "../feedback/ErrorState.jsx";
import { Card } from "../layout/Card.jsx";
import { DataTable } from "./DataTable.jsx";
import { Pagination } from "./Pagination.jsx";

// A complete list: address -> request -> store -> table.
// table: result of useTableQuery · data: slice with { list, totalCount, loading, error }
// params: fixed filters that are not in the address, for example { scope: "past" }
export function ResourceList({ table, thunk, data, clear, params, columns, caption, filters, empty, onRowClick }) {
  const dispatch = useDispatch();
  const { query, isFiltered, setPage, setLimit, setSort, resetAll } = table;
  const request = useMemo(() => ({ query: cleanParams({ ...query, ...params }) }), [query, params]);
  const reload = useFetch(thunk, request);

  // Another page may use the same slice.
  useEffect(
    () => () => {
      dispatch(clear());
    },
    [dispatch, clear],
  );

  // The last entry of the last page was deleted: go to the page that is now the last one.
  const { list, totalCount, loaded, loading, error } = data;
  const isPastEnd = loaded && !loading && list.length === 0 && totalCount > 0 && query.skip > 0;
  const lastPage = Math.floor(Math.max(0, totalCount - 1) / query.limit) * query.limit;
  useEffect(() => {
    if (isPastEnd) setPage(lastPage);
  }, [isPastEnd, lastPage, setPage]);

  const renderBody = () => {
    if (error) return <ErrorState error={error} onRetry={reload} />;
    if (loaded && !loading && totalCount === 0) {
      return isFiltered ? (
        <EmptyState title="Nothing matches these filters" action={<Button onClick={resetAll}>Reset filters</Button>} />
      ) : (
        empty
      );
    }
    return (
      <>
        <DataTable
          caption={caption}
          columns={columns}
          rows={list}
          loading={loading || !loaded}
          sortBy={query.sortBy}
          sortOrder={query.sortOrder}
          onSort={setSort}
          onRowClick={onRowClick}
        />
        {loaded && (
          <Pagination skip={query.skip} limit={query.limit} totalCount={totalCount} onPage={setPage} onLimit={setLimit} />
        )}
      </>
    );
  };

  return (
    <Card padded={false}>
      {filters && (
        <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:flex-wrap lg:items-center">
          {filters}
          {isFiltered && (
            <Button variant="ghost" onClick={resetAll}>
              Reset
            </Button>
          )}
        </div>
      )}
      {renderBody()}
    </Card>
  );
}

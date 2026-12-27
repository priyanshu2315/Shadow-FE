import { useCallback } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { SearchInput } from "../../components/inputs/SearchInput.jsx";
import { PageHead } from "../../components/layout/PageHead.jsx";
import { ResourceList } from "../../components/tables/ResourceList.jsx";
import { ROUTES } from "../../constants/routes.js";
import { useTableQuery } from "../../hooks/useTableQuery.js";
import { fetchCalls } from "../../redux/actions/callActions.js";
import { clearCalls } from "../../redux/slices/callSlice.js";
import { HISTORY_COLUMNS } from "./callColumns.jsx";
import { CallFilters } from "./CallFilters.jsx";
import { CALL_HISTORY_TABLE, PAST_CALLS } from "./callLists.js";

export default function CallHistoryPage() {
  const navigate = useNavigate();
  const table = useTableQuery(CALL_HISTORY_TABLE);
  const data = useSelector((state) => state.calls);
  const openCall = useCallback((call) => navigate(ROUTES.CALL(call.id)), [navigate]);

  return (
    <>
      <PageHead title="Meeting History" description="Every past call of all your schedules, with its own result." />
      <ResourceList
        caption="Past calls"
        table={table}
        thunk={fetchCalls}
        data={data}
        clear={clearCalls}
        params={PAST_CALLS}
        columns={HISTORY_COLUMNS}
        onRowClick={openCall}
        filters={
          <CallFilters table={table}>
            <div className="lg:w-56">
              <SearchInput label="Search by meeting name" placeholder="Meeting name" value={table.query.search} onSearch={table.setSearch} />
            </div>
          </CallFilters>
        }
        empty={<EmptyState title="No past calls yet">A call appears here as soon as it has ended, failed or been skipped.</EmptyState>}
      />
    </>
  );
}

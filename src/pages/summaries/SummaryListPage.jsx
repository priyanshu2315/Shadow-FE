import { useCallback } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Badge } from "../../components/badges/Badge.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { FilterDateRange } from "../../components/inputs/FilterDateRange.jsx";
import { SearchInput } from "../../components/inputs/SearchInput.jsx";
import { PageHead } from "../../components/layout/PageHead.jsx";
import { ResourceList } from "../../components/tables/ResourceList.jsx";
import { ROUTES } from "../../constants/routes.js";
import { useTableQuery } from "../../hooks/useTableQuery.js";
import { fetchSummaries } from "../../redux/actions/summaryActions.js";
import { clearSummaries } from "../../redux/slices/summarySlice.js";
import { formatCallTime, formatDate } from "../../utils/format.js";

const TABLE = { sortBy: "startAt", sortKeys: ["startAt"], sortOrder: "desc", filters: ["search", "dateFrom", "dateTo"] };

const COLUMNS = [
  {
    key: "meeting",
    header: "Meeting",
    render: ({ callId, call }) => (
      <Link to={ROUTES.SUMMARY(callId)} className="link">
        {call.meetingName}
      </Link>
    ),
  },
  { key: "date", header: "Date", sortKey: "startAt", render: ({ call }) => <span className="whitespace-nowrap">{formatDate(call.localDate)}</span> },
  { key: "time", header: "Time", mono: true, render: ({ call }) => formatCallTime(call) },
  {
    key: "overview",
    header: "Overview",
    wide: true,
    render: ({ overview, isPartial }) => (
      <div className="flex items-start gap-2">
        <span className="line-clamp-2">{overview}</span>
        {isPartial && <Badge variant="amber">Partial</Badge>}
      </div>
    ),
  },
];

export default function SummaryListPage() {
  const navigate = useNavigate();
  const table = useTableQuery(TABLE);
  const data = useSelector((state) => state.summaries);
  const open = useCallback((summary) => navigate(ROUTES.SUMMARY(summary.callId)), [navigate]);
  const { query, setSearch, setFilter } = table;
  const summary = useSelector((state) => state.bridge.config.data?.capabilities.summary);

  return (
    <>
      <PageHead title="AI Summaries" description="One summary per call, for calls with summaries switched on." />
      <ResourceList
        caption="Summaries"
        table={table}
        thunk={fetchSummaries}
        data={data}
        clear={clearSummaries}
        columns={COLUMNS}
        onRowClick={open}
        filters={
          <>
            <div className="lg:w-64">
              <SearchInput label="Search by meeting name" placeholder="Meeting name" value={query.search} onSearch={setSearch} />
            </div>
            <FilterDateRange
              from={query.dateFrom}
              to={query.dateTo}
              onChangeFrom={(value) => setFilter("dateFrom", value)}
              onChangeTo={(value) => setFilter("dateTo", value)}
            />
          </>
        }
        empty={
          summary?.available === false ? (
            <EmptyState title="Summaries are not available">{summary.reason}</EmptyState>
          ) : (
            <EmptyState title="No summaries yet">Switch on “Generate AI summary” in a schedule. The summary appears here after the call.</EmptyState>
          )
        }
      />
    </>
  );
}

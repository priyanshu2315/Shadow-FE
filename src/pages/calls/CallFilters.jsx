import { FilterDateRange } from "../../components/inputs/FilterDateRange.jsx";
import { FilterMultiSelect } from "../../components/inputs/FilterSelect.jsx";
import { PAST_CALL_STATUS_OPTIONS, SUMMARY_STATUS_OPTIONS } from "../../constants/options.js";

export function CallFilters({ table, children }) {
  const { query, setFilter } = table;
  return (
    <>
      {children}
      <div className="lg:w-48">
        <FilterMultiSelect label="Result" value={query.status} onChange={(value) => setFilter("status", value)} options={PAST_CALL_STATUS_OPTIONS} />
      </div>
      <div className="lg:w-48">
        <FilterMultiSelect
          label="Summary"
          value={query.summaryStatus}
          onChange={(value) => setFilter("summaryStatus", value)}
          options={SUMMARY_STATUS_OPTIONS}
        />
      </div>
      <FilterDateRange
        from={query.dateFrom}
        to={query.dateTo}
        onChangeFrom={(value) => setFilter("dateFrom", value)}
        onChangeTo={(value) => setFilter("dateTo", value)}
      />
    </>
  );
}

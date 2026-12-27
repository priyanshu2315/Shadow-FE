import { Select } from "./Select.jsx";

export const FilterSelect = ({ label, value, onChange, options }) => (
  <Select aria-label={label} placeholder={label} isClearable isSearchable={false} value={value} onChange={onChange} options={options} />
);

// In the address and in the API several values are separated by commas.
export const FilterMultiSelect = ({ label, value, onChange, options }) => (
  <Select
    aria-label={label}
    placeholder={label}
    isMulti
    isSearchable={false}
    closeMenuOnSelect={false}
    value={value.split(",").filter(Boolean)}
    onChange={(next) => onChange(next.join(","))}
    options={options}
  />
);

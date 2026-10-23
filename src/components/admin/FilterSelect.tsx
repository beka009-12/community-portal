import type { FC } from "react";
import type { Choice } from "@/src/api/choices";
import form from "@/src/ui/form/form.module.scss";
import scss from "./Admin.module.scss";

interface IFilterSelectProps {
  id: string;
  label: string;
  // "" = no filter; `options` holds the rest.
  value: string;
  allLabel: string;
  options: Choice[];
  onChange: (value: string) => void;
}

const FilterSelect: FC<IFilterSelectProps> = ({ id, label, value, allLabel, options, onChange }) => (
  <div className={`${form.field} ${scss.filter}`}>
    <label htmlFor={id}>{label}</label>
    <span className={form.select}>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </span>
  </div>
);

export default FilterSelect;

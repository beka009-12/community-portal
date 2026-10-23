import type { FC, ReactNode } from "react";
import scss from "./form.module.scss";

interface IFieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  required?: boolean;
  full?: boolean;
  children: ReactNode;
}

// Pair with aria-describedby={`${htmlFor}-error`} on the control when `error` is set.
const Field: FC<IFieldProps> = ({ label, htmlFor, error, hint, required, full, children }) => (
  <div className={`${scss.field} ${full ? scss.full : ""}`}>
    <label htmlFor={htmlFor}>
      {label}
      {required && <span className={scss.required}> *</span>}
    </label>
    {children}
    {hint && !error && <p className={scss.hint}>{hint}</p>}
    {error && (
      <p id={`${htmlFor}-error`} className={scss.error}>
        {error}
      </p>
    )}
  </div>
);

export default Field;

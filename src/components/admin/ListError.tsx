import type { FC } from "react";
import { isNotFound } from "@/src/api/errors";
import { LoadError } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";

interface IListErrorProps {
  error: unknown;
  page: number;
  onFirstPage: () => void;
  onRetry: () => void;
}

// DRF answers 404 for a page past the end: a page number left over in the
// URL after the list got shorter.
const ListError: FC<IListErrorProps> = ({ error, page, onFirstPage, onRetry }) =>
  isNotFound(error) && page > 1 ? (
    <p role="alert" className={form.alert}>
      Такой страницы в списке нет.
      <button type="button" className={form.retry} onClick={onFirstPage}>
        К первой странице
      </button>
    </p>
  ) : (
    <LoadError onRetry={onRetry} />
  );

export default ListError;

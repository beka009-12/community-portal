import type { FC } from "react";
import form from "@/src/ui/form/form.module.scss";
import scss from "./Admin.module.scss";

// API.md: every list comes in pages of 20.
const PAGE_SIZE = 20;

interface IPagerProps {
  page: number;
  count: number;
  onPage: (page: number) => void;
}

const Pager: FC<IPagerProps> = ({ page, count, onPage }) => {
  const pages = Math.ceil(count / PAGE_SIZE);
  if (pages <= 1) return null;

  return (
    <nav className={scss.pager} aria-label="Страницы списка">
      <button type="button" className={form.smallButton} disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Назад
      </button>
      <span>
        {page} из {pages}
      </span>
      <button type="button" className={form.smallButton} disabled={page >= pages} onClick={() => onPage(page + 1)}>
        Дальше
      </button>
    </nav>
  );
};

export default Pager;

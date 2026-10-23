import type { FC } from "react";
import scss from "./form.module.scss";

interface IFormSkeletonProps {
  rows: number;
}

export const FormSkeleton: FC<IFormSkeletonProps> = ({ rows }) => (
  <div className={scss.skeleton} aria-busy="true" aria-label="Загрузка">
    {Array.from({ length: rows }, (_, index) => (
      <span key={index} />
    ))}
  </div>
);

interface ILoadErrorProps {
  onRetry: () => void;
}

export const LoadError: FC<ILoadErrorProps> = ({ onRetry }) => (
  <p role="alert" className={scss.alert}>
    Не удалось загрузить данные.
    <button type="button" className={scss.retry} onClick={onRetry}>
      Повторить
    </button>
  </p>
);

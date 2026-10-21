"use client";

import type { FC } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftIcon } from "@/src/ui/icons";

interface IBackButtonProps {
  className?: string;
}

const BackButton: FC<IBackButtonProps> = ({ className }) => {
  const router = useRouter();

  // Opened straight from a link there's nothing to go back to: go home.
  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push("/");
  };

  return (
    <button type="button" className={className} onClick={goBack}>
      <ArrowLeftIcon />
      Назад
    </button>
  );
};

export default BackButton;

"use client";

import { type ChangeEvent, type FC, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { toFormFailure } from "@/src/api/errors";
import { getMeReadQueryKey, useMeRead } from "@/src/api/generated/endpoints/me/me";
import type { Me } from "@/src/api/generated/models";
import { uploadAvatar } from "@/src/api/me";
import { mediaUrl } from "@/src/lib/media";
import { displayName, initials } from "@/src/lib/people";
import { avatarError } from "@/src/lib/validation/account";
import { IMAGE_ACCEPT } from "@/src/lib/validation/form";
import { LoadError } from "@/src/ui/form/LoadState";
import { PencilIcon, PlusIcon } from "@/src/ui/icons";
import scss from "./ProfileHero.module.scss";

type Gap =
  | { label: string; kind: "avatar" }
  | { label: string; kind: "field"; id: string }
  | { label: string; kind: "page"; href: string };

// What the public card still lacks, in the order a visitor notices it.
function gapsOf(me: Me): Gap[] {
  const gaps: Gap[] = [];
  if (!me.avatar) gaps.push({ label: "Фото", kind: "avatar" });
  if (!me.first_name || !me.last_name) gaps.push({ label: "Имя", kind: "field", id: "profile-first_name" });
  if (!me.skills) gaps.push({ label: "Навыки", kind: "field", id: "profile-skills" });
  if (!me.bio) gaps.push({ label: "О себе", kind: "field", id: "profile-bio" });
  if (!me.work?.length) gaps.push({ label: "Опыт работы", kind: "page", href: "/account/resume" });
  return gaps;
}

// The API's rule: a member is on the showcase once a name, bio or skills are filled.
function visibilityOf(me: Me): { live: boolean; text: string } {
  if (me.role === "Admin") return { live: false, text: "Аккаунт администратора на витрине не показывается" };
  if (me.status === "Active") return { live: true, text: "Виден на витрине" };
  return { live: false, text: "Не виден на витрине: заполните имя, «о себе» или навыки" };
}

const focusField = (id: string) => {
  const field = document.getElementById(id);
  if (!field) return;
  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  field.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "center" });
  field.focus({ preventScroll: true });
};

interface ICardProps {
  me: Me;
}

const Card: FC<ICardProps> = ({ me }) => {
  const queryClient = useQueryClient();
  const choices = useChoices();
  const upload = useMutation({ mutationFn: uploadAvatar });
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const src = mediaUrl(me.avatar);
  const { live, text } = visibilityOf(me);
  const gaps = me.role === "Admin" ? [] : gapsOf(me);
  const pickAvatar = () => inputRef.current?.click();

  // Uploads right after the pick: there's nothing else to fill in.
  const handleAvatar = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Lets the same file be picked again after an error.
    event.target.value = "";
    if (!file) return;
    const problem = avatarError(file);
    setError(problem);
    if (problem) return;
    try {
      queryClient.setQueryData(getMeReadQueryKey(), await upload.mutateAsync(file));
    } catch (failure) {
      const { message, fieldErrors } = toFormFailure(failure, ["avatar"]);
      setError(fieldErrors.avatar ?? message ?? null);
    }
  };

  return (
    <section className={scss.ProfileHero} aria-label="Ваша карточка на витрине">
      <button
        type="button"
        className={scss.avatar}
        onClick={pickAvatar}
        disabled={upload.isPending}
        aria-busy={upload.isPending}
        aria-label={src ? "Сменить фото" : "Загрузить фото"}
        title="JPG, PNG или WebP, до 5 МБ"
      >
        {src ? <Image src={src} alt="" width={120} height={120} unoptimized /> : <span>{initials(me)}</span>}
        <span className={scss.badge} aria-hidden="true">
          <PencilIcon />
        </span>
      </button>
      <input ref={inputRef} type="file" accept={IMAGE_ACCEPT} hidden onChange={handleAvatar} />

      <div className={scss.identity}>
        <h1 className={scss.name}>{displayName(me)}</h1>
        <p className={scss.position}>{choiceLabel(choices.data?.positions, me.position) || "Направление не выбрано"}</p>
        <p className={scss.status} data-live={live}>
          <span className={scss.dot} aria-hidden="true" />
          {text}
        </p>
        {error && (
          <p role="alert" className={scss.error}>
            {error}
          </p>
        )}
      </div>

      {gaps.length > 0 && (
        <div className={scss.gaps}>
          <p className={scss.gapsTitle}>Чего не хватает карточке</p>
          <ul className={scss.gapList}>
            {gaps.map((gap) => (
              <li key={gap.label}>
                {gap.kind === "page" ? (
                  <Link href={gap.href} className={scss.gap}>
                    <PlusIcon />
                    {gap.label}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className={scss.gap}
                    onClick={() => (gap.kind === "avatar" ? pickAvatar() : focusField(gap.id))}
                  >
                    <PlusIcon />
                    {gap.label}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};

const ProfileHero: FC = () => {
  const me = useMeRead();
  if (me.isError) return <LoadError onRetry={() => void me.refetch()} />;
  if (me.isPending) {
    return (
      <section className={scss.ProfileHero} aria-busy="true" aria-label="Загрузка">
        <span className={`${scss.avatar} ${scss.placeholder}`} />
        <div className={scss.identity}>
          <span className={scss.line} />
          <span className={`${scss.line} ${scss.lineShort}`} />
        </div>
      </section>
    );
  }
  return <Card me={me.data} />;
};

export default ProfileHero;

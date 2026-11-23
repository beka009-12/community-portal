"use client";

import { type ChangeEvent, type FC, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { positionLabels, useChoices } from "@/src/api/choices";
import { toFormFailure } from "@/src/api/errors";
import { getMeReadQueryKey, useMeRead } from "@/src/api/generated/endpoints/me/me";
import type { Me } from "@/src/api/generated/models";
import { removeAvatar, uploadAvatar } from "@/src/api/me";
import { mediaUrl } from "@/src/lib/media";
import { displayName, initials } from "@/src/lib/people";
import { avatarError } from "@/src/lib/validation/account";
import { IMAGE_ACCEPT } from "@/src/lib/validation/form";
import { HeroRings } from "@/src/components/portal/Hero";
import { LoadError } from "@/src/ui/form/LoadState";
import { PencilIcon } from "@/src/ui/icons";
import AvatarDialog from "./AvatarDialog";
import scss from "./ProfileHero.module.scss";

// What the public card still lacks, in the order a visitor notices it.
// Only a list: the photo is changed by the avatar, the rest in the cards
// below, so no second set of buttons here. The résumé has its own page.
function gapsOf(me: Me): string[] {
  const gaps: string[] = [];
  if (!me.avatar) gaps.push("фото");
  if (!me.first_name || !me.last_name) gaps.push("имя");
  if (!me.skills) gaps.push("навыки");
  if (!me.bio) gaps.push("о себе");
  return gaps;
}

// The API's rule: a member is on the showcase once a name, bio or skills are
// filled. What exactly is missing, the gaps card beside it says. An admin is
// never shown: the page's description says so (profile/page.tsx).
function visibilityOf(me: Me): { live: boolean; text: string } | null {
  if (me.role === "Admin") return null;
  if (me.status === "Active") return { live: true, text: "Виден на витрине" };
  return { live: false, text: "Заполните профиль" };
}

interface ICardProps {
  me: Me;
}

const Card: FC<ICardProps> = ({ me }) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const choices = useChoices();
  const upload = useMutation({ mutationFn: uploadAvatar });
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  // An object URL of the picked photo while it's being framed.
  const [source, setSource] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const src = mediaUrl(me.avatar);
  const visibility = visibilityOf(me);
  const gaps = me.role === "Admin" ? [] : gapsOf(me);

  useEffect(() => {
    if (!source) return;
    return () => URL.revokeObjectURL(source);
  }, [source]);

  // No photo yet: straight to the files. A photo: open it in the frame.
  const handleAvatarClick = () => {
    setError(null);
    if (src) setDialogOpen(true);
    else inputRef.current?.click();
  };

  // A picked photo goes to the editor first, the upload comes after framing.
  const openFile = (file: File | undefined) => {
    if (!file) return;
    const problem = avatarError(file);
    setError(problem);
    if (problem) return;
    setSource(URL.createObjectURL(file));
    setDialogOpen(true);
  };

  const handlePick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Lets the same file be picked again after an error.
    event.target.value = "";
    openFile(file);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setSource(null);
    setError(null);
  };

  const saveAvatar = async (file: File) => {
    setError(null);
    try {
      queryClient.setQueryData(getMeReadQueryKey(), await upload.mutateAsync(file));
      // The phone's top bar draws the avatar on the server.
      router.refresh();
      closeDialog();
    } catch (failure) {
      const { message, fieldErrors } = toFormFailure(failure, ["avatar"]);
      setError(fieldErrors.avatar ?? message ?? "Не удалось сохранить фото. Попробуйте ещё раз.");
    }
  };

  const deleteAvatar = async () => {
    try {
      queryClient.setQueryData(getMeReadQueryKey(), await removeAvatar());
      router.refresh();
      closeDialog();
    } catch (failure) {
      throw new Error(toFormFailure(failure, []).message ?? "Не удалось удалить фото. Попробуйте ещё раз.");
    }
  };

  return (
    <section className={scss.ProfileHero} aria-label="Ваша карточка на витрине">
      <HeroRings />
      <button
        type="button"
        className={scss.avatar}
        onClick={handleAvatarClick}
        disabled={upload.isPending}
        aria-busy={upload.isPending}
        aria-haspopup="dialog"
        aria-label={src ? "Изменить фото профиля" : "Загрузить фото"}
        title={src ? "Изменить фото" : "JPG, PNG или WebP, до 20 МБ"}
      >
        {src ? <Image src={src} alt="" width={120} height={120} loading="eager" /> : <span>{initials(me)}</span>}
        <span className={scss.badge} aria-hidden="true">
          <PencilIcon />
        </span>
      </button>
      <input ref={inputRef} type="file" accept={IMAGE_ACCEPT} hidden onChange={handlePick} />
      <AvatarDialog
        open={dialogOpen}
        current={src}
        source={source}
        pending={upload.isPending}
        error={error}
        onFile={openFile}
        onSave={saveAvatar}
        onRemove={deleteAvatar}
        onClose={closeDialog}
      />

      <div className={scss.identity}>
        <h1 className={scss.name}>{displayName(me)}</h1>
        <p className={scss.position}>{positionLabels(choices.data?.positions, me) || "Направление не выбрано"}</p>
        {visibility && (
          <p className={scss.status} data-live={visibility.live}>
            <span className={scss.dot} aria-hidden="true" />
            {visibility.text}
          </p>
        )}
        {error && !dialogOpen && (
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
              <li key={gap} className={scss.gap}>
                {gap}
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
        <HeroRings />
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

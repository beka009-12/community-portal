"use client";

import { type FC, useEffect, useState } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { toFormFailure } from "@/src/api/errors";
import { useMembersList } from "@/src/api/generated/endpoints/members/members";
import { useUsersList } from "@/src/api/generated/endpoints/users/users";
import { displayName, initials } from "@/src/lib/people";
import form from "@/src/ui/form/form.module.scss";
import Avatar from "./Avatar";
import scss from "./Membership.module.scss";

const SEARCH_DELAY_MS = 300;

interface IMemberPickerProps {
  // Already in: left out of the results.
  excludeIds: number[];
  // Admin: search every active account, not just the showcase.
  everyone?: boolean;
  onPick: (userId: number) => Promise<unknown>;
  onDone: () => void;
}

interface ICandidate {
  id?: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  avatar?: string | null;
  position?: string;
}

// A lead searches members/, which lists filled-in profiles only, so a member
// with an empty profile can't be found (and added) by them yet. The admin
// searches users/ (Admin only), where everyone is.
const MemberPicker: FC<IMemberPickerProps> = ({ excludeIds, everyone = false, onPick, onDone }) => {
  const choices = useChoices();
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const showcase = useMembersList(search ? { search } : undefined, {
    query: { placeholderData: keepPreviousData, enabled: !everyone },
  });
  const accounts = useUsersList(
    { search: search || undefined, is_active: "true" },
    { query: { placeholderData: keepPreviousData, enabled: everyone } },
  );
  const members = everyone ? accounts : showcase;
  const results: ICandidate[] = members.data?.results ?? [];
  const found = results.filter((member) => !excludeIds.includes(member.id ?? -1));
  const more = (members.data?.count ?? 0) > results.length;

  const pick = async (userId: number) => {
    setAdding(userId);
    setError(null);
    try {
      await onPick(userId);
      onDone();
    } catch (failure) {
      const { message, fieldErrors } = toFormFailure(failure, ["user_id"]);
      setError(fieldErrors.user_id ?? message ?? null);
      setAdding(null);
    }
  };

  return (
    <div className={form.stack}>
      <div className={form.field}>
        <label htmlFor="member-search">{everyone ? "Имя, фамилия или логин" : "Имя, фамилия или навык"}</label>
        <input
          id="member-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={everyone ? "Например, Айзада" : "Например, Айзада или React"}
          autoComplete="off"
          autoFocus
        />
        <p className={form.hint}>
          {everyone ? "Ищем по всем активным аккаунтам, даже с пустым профилем." : "Находятся только участники с заполненным профилем."}
        </p>
      </div>

      {error && (
        <p role="alert" className={form.alert}>
          {error}
        </p>
      )}

      {members.isError ? (
        <p role="alert" className={form.alert}>
          Не удалось загрузить участников.
          <button type="button" className={form.retry} onClick={() => void members.refetch()}>
            Повторить
          </button>
        </p>
      ) : members.isPending ? (
        <p className={form.hint}>Ищем…</p>
      ) : found.length === 0 ? (
        <p className={scss.empty}>{search ? "Никого не нашли. Попробуйте другое имя." : "Все найденные участники уже здесь."}</p>
      ) : (
        <ul className={scss.list} aria-busy={members.isFetching}>
          {found.map((member) => (
            <li key={member.id}>
              <button
                type="button"
                className={`${scss.row} ${scss.rowLink}`}
                disabled={adding !== null}
                aria-busy={adding === member.id}
                onClick={() => member.id !== undefined && void pick(member.id)}
              >
                <Avatar image={member.avatar} fallback={initials(member)} />
                <span className={scss.text}>
                  <span className={scss.name}>{displayName(member)}</span>
                  <span className={scss.meta}>{choiceLabel(choices.data?.positions, member.position) || member.username}</span>
                </span>
                <span className={scss.tag}>{adding === member.id ? "Добавляем…" : "Добавить"}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {more && <p className={form.hint}>Показаны первые совпадения. Уточните поиск, если нужного нет.</p>}
    </div>
  );
};

export default MemberPicker;

"use client";

import { type FC, type KeyboardEvent, useEffect, useState } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import { positionLabels, useChoices } from "@/src/api/choices";
import { toFormFailure } from "@/src/api/errors";
import { useMembersList } from "@/src/api/generated/endpoints/members/members";
import { useUsersList } from "@/src/api/generated/endpoints/users/users";
import { displayName, initials } from "@/src/lib/people";
import form from "@/src/ui/form/form.module.scss";
import { CheckIcon } from "@/src/ui/icons";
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
  positions?: string[];
}

// A lead searches members/, which lists filled-in profiles only, so a member
// with an empty profile can't be found (and added) by them yet. The admin
// searches users/ (Admin only), where everyone is.
// Several people are ticked, then added with one button (or Enter in the
// search). A tick outlives a new search: the count on the button is the
// whole selection, not just what the list shows now.
const MemberPicker: FC<IMemberPickerProps> = ({ excludeIds, everyone = false, onPick, onDone }) => {
  const choices = useChoices();
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Map<number, ICandidate>>(() => new Map());
  const [adding, setAdding] = useState(false);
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

  const toggle = (member: ICandidate) => {
    const id = member.id;
    if (id === undefined) return;
    setSelected((current) => {
      const next = new Map(current);
      if (next.has(id)) next.delete(id);
      else next.set(id, member);
      return next;
    });
  };

  // One request per person, in order. Whoever was added leaves the
  // selection; whoever wasn't stays ticked, with the first reason shown.
  const addSelected = async () => {
    if (selected.size === 0 || adding) return;
    setAdding(true);
    setError(null);
    const left = new Map(selected);
    let firstError: string | null = null;
    for (const [id, member] of selected) {
      try {
        await onPick(id);
        left.delete(id);
      } catch (failure) {
        const { message, fieldErrors } = toFormFailure(failure, ["user_id"]);
        firstError ??= `${displayName(member)}: ${fieldErrors.user_id ?? message ?? "не удалось добавить"}`;
      }
    }
    setSelected(left);
    setAdding(false);
    if (left.size === 0) onDone();
    else setError(firstError);
  };

  const handleSearchKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    // Never submits a form the dialog may sit in.
    event.preventDefault();
    void addSelected();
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
          onKeyDown={handleSearchKey}
          placeholder={everyone ? "Например, Айзада" : "Например, Айзада или React"}
          autoComplete="off"
          autoFocus
        />
        <p className={form.hint}>
          {everyone ? "Ищем по всем активным аккаунтам, даже с пустым профилем." : "Находятся только участники с заполненным профилем."}
        </p>
      </div>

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
        <ul className={`${scss.list} ${scss.pickList}`} aria-label="Найденные участники" aria-busy={members.isFetching}>
          {found.map((member) => {
            const checked = member.id !== undefined && selected.has(member.id);
            return (
              <li key={member.id}>
                <label className={`${scss.row} ${scss.pickRow}`} data-checked={checked}>
                  <input
                    type="checkbox"
                    className={scss.pickInput}
                    checked={checked}
                    disabled={adding}
                    onChange={() => toggle(member)}
                  />
                  <Avatar image={member.avatar} fallback={initials(member)} />
                  <span className={scss.text}>
                    <span className={scss.name}>{displayName(member)}</span>
                    <span className={scss.meta}>{positionLabels(choices.data?.positions, member) || member.username}</span>
                  </span>
                  <span className={scss.check} aria-hidden="true">
                    {checked && <CheckIcon />}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
      {more && <p className={form.hint}>Показаны первые совпадения. Уточните поиск, если нужного нет.</p>}

      <div className={form.actions} data-actions>
        {error && (
          <p role="alert" className={form.alert}>
            {error}
          </p>
        )}
        <button
          type="button"
          className={form.button}
          disabled={selected.size === 0 || adding}
          aria-busy={adding}
          onClick={() => void addSelected()}
        >
          {adding ? "Добавляем…" : selected.size > 0 ? `Добавить (${selected.size})` : "Добавить"}
        </button>
      </div>
    </div>
  );
};

export default MemberPicker;

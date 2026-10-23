"use client";

import { type FC, useState } from "react";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { toFormFailure } from "@/src/api/errors";
import { canRemove, type IMembership, type MembershipRole } from "@/src/lib/membership";
import { displayName, initials } from "@/src/lib/people";
import ConfirmButton from "@/src/ui/ConfirmButton";
import Dialog from "@/src/ui/Dialog";
import form from "@/src/ui/form/form.module.scss";
import { PlusIcon } from "@/src/ui/icons";
import Avatar from "./Avatar";
import MemberPicker from "./MemberPicker";
import scss from "./Membership.module.scss";

interface IMemberRosterProps {
  members: readonly IMembership[];
  meId: number | undefined;
  accountRole: string | undefined;
  // Lead of this team/project, or the admin.
  canManage: boolean;
  addTitle: string;
  empty: string;
  onAdd: (userId: number) => Promise<unknown>;
  onRemove: (userId: number) => Promise<unknown>;
  // Admin only (API.md): appoints and removes leads.
  onRoleChange?: (userId: number, role: MembershipRole) => Promise<unknown>;
}

interface IRoleToggleProps {
  lead: boolean;
  onToggle: () => Promise<unknown>;
}

const RoleToggle: FC<IRoleToggleProps> = ({ lead, onToggle }) => {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = async () => {
    setPending(true);
    setError(null);
    try {
      await onToggle();
    } catch (failure) {
      const { message, fieldErrors } = toFormFailure(failure, ["role"]);
      setError(fieldErrors.role ?? message ?? null);
    } finally {
      setPending(false);
    }
  };

  return (
    <span className={form.confirm}>
      <button type="button" className={form.smallButton} disabled={pending} aria-busy={pending} onClick={() => void toggle()}>
        {pending ? "Сохраняем…" : lead ? "Снять тимлида" : "Сделать тимлидом"}
      </button>
      {error && (
        <span role="alert" className={form.error}>
          {error}
        </span>
      )}
    </span>
  );
};

// Leads first, then everyone else; the lead sees who they may remove.
const MemberRoster: FC<IMemberRosterProps> = ({
  members,
  meId,
  accountRole,
  canManage,
  addTitle,
  empty,
  onAdd,
  onRemove,
  onRoleChange,
}) => {
  const choices = useChoices();
  const [adding, setAdding] = useState(false);
  const sorted = [...members].sort((a, b) => Number(b.role === "Team_Lead") - Number(a.role === "Team_Lead"));
  const ids = members.flatMap((member) => (member.user?.id === undefined ? [] : [member.user.id]));

  const remove = async (userId: number) => {
    try {
      await onRemove(userId);
    } catch (failure) {
      throw new Error(toFormFailure(failure, []).message);
    }
  };

  return (
    <div className={form.stack}>
      {sorted.length === 0 ? (
        <p className={scss.empty}>{empty}</p>
      ) : (
        <ul className={scss.list}>
          {sorted.map(({ user, role }) =>
            user ? (
              <li key={user.id} className={scss.row}>
                <Avatar image={user.avatar} fallback={initials(user)} />
                <span className={scss.text}>
                  <span className={scss.name}>
                    {displayName(user)}
                    {user.id === meId && <span className={scss.you}> (вы)</span>}
                  </span>
                  <span className={scss.meta}>{choiceLabel(choices.data?.positions, user.position)}</span>
                </span>
                <span className={`${scss.tag} ${role === "Team_Lead" ? scss.tagLead : ""}`}>
                  {choiceLabel(choices.data?.member_roles, role)}
                </span>
                {onRoleChange && user.id !== undefined && (
                  <RoleToggle
                    lead={role === "Team_Lead"}
                    onToggle={() => onRoleChange(user.id as number, role === "Team_Lead" ? "Member" : "Team_Lead")}
                  />
                )}
                {canManage && user.id !== undefined && user.id !== meId && canRemove({ role }, accountRole) && (
                  <ConfirmButton label="Убрать" confirmLabel="Да, убрать" onConfirm={() => remove(user.id as number)} />
                )}
              </li>
            ) : null,
          )}
        </ul>
      )}

      {canManage && (
        <>
          <button type="button" className={form.addRow} onClick={() => setAdding(true)}>
            <PlusIcon />
            Добавить участника
          </button>
          <Dialog open={adding} title={addTitle} onClose={() => setAdding(false)} confirmDiscard={false}>
            <MemberPicker
              excludeIds={ids}
              everyone={accountRole === "Admin"}
              onPick={onAdd}
              onDone={() => setAdding(false)}
            />
          </Dialog>
        </>
      )}
    </div>
  );
};

export default MemberRoster;

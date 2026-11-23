"use client";

import { type FC, useState } from "react";
import { choiceLabel, positionLabels, useChoices } from "@/src/api/choices";
import { toFormFailure } from "@/src/api/errors";
import { canRemove, type IMembership, type MembershipRole } from "@/src/lib/membership";
import { displayName, initials } from "@/src/lib/people";
import ConfirmButton from "@/src/ui/ConfirmButton";
import DangerZone from "@/src/ui/DangerZone";
import Dialog from "@/src/ui/Dialog";
import form from "@/src/ui/form/form.module.scss";
import { ChevronRightIcon, PlusIcon } from "@/src/ui/icons";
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
      <button
        type="button"
        className={`${form.button} ${form.buttonGhost}`}
        disabled={pending}
        aria-busy={pending}
        onClick={() => void toggle()}
      >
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

interface IMemberRowsProps {
  members: readonly IMembership[];
  meId: number | undefined;
  empty: string;
  // Rows that open something: a click hands over that member's id.
  selectable?: (member: IMembership) => boolean;
  onSelect?: (userId: number) => void;
}

// Leads first, then everyone else. Read-only unless a row is selectable.
export const MemberRows: FC<IMemberRowsProps> = ({ members, meId, empty, selectable, onSelect }) => {
  const choices = useChoices();
  const sorted = [...members].sort((a, b) => Number(b.role === "Team_Lead") - Number(a.role === "Team_Lead"));

  if (sorted.length === 0) return <p className={scss.empty}>{empty}</p>;
  return (
    <ul className={scss.list}>
      {sorted.map((member) => {
        const { user, role } = member;
        if (!user) return null;
        const content = (
          <>
            <Avatar image={user.avatar} fallback={initials(user)} />
            <span className={scss.text}>
              <span className={scss.name}>
                {displayName(user)}
                {user.id === meId && <span className={scss.you}> (вы)</span>}
              </span>
              <span className={scss.meta}>{positionLabels(choices.data?.positions, user)}</span>
            </span>
            <span className={`${scss.tag} ${role === "Team_Lead" ? scss.tagLead : ""}`}>
              {choiceLabel(choices.data?.member_roles, role)}
            </span>
          </>
        );
        const userId = user.id;
        return (
          <li key={userId}>
            {userId !== undefined && onSelect && selectable?.(member) ? (
              <button
                type="button"
                className={`${scss.row} ${scss.rowLink}`}
                aria-haspopup="dialog"
                onClick={() => onSelect(userId)}
              >
                {content}
                <span className={scss.chevron}>
                  <ChevronRightIcon />
                </span>
              </button>
            ) : (
              <div className={scss.row}>{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
};

// The roster with its management: a row the viewer may change opens a
// dialog with what they may do to that member, so the list itself carries
// no buttons.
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
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const ids = members.flatMap((member) => (member.user?.id === undefined ? [] : [member.user.id]));
  const removable = (userId: number | undefined, role: MembershipRole | undefined) =>
    canManage && userId !== undefined && userId !== meId && canRemove({ role }, accountRole);
  const selected = members.find((member) => member.user?.id === selectedId);
  const selectedUserId = selected?.user?.id;
  const selectedLead = selected?.role === "Team_Lead";
  const close = () => setSelectedId(null);

  const remove = async (userId: number) => {
    try {
      await onRemove(userId);
    } catch (failure) {
      throw new Error(toFormFailure(failure, []).message);
    }
    close();
  };

  return (
    <div className={form.stack}>
      <MemberRows
        members={members}
        meId={meId}
        empty={empty}
        selectable={(member) => Boolean(onRoleChange) || removable(member.user?.id, member.role)}
        onSelect={setSelectedId}
      />

      {selected?.user && selectedUserId !== undefined && (
        <Dialog
          open
          title={displayName(selected.user)}
          description={[positionLabels(choices.data?.positions, selected.user), choiceLabel(choices.data?.member_roles, selected.role)]
            .filter(Boolean)
            .join(" · ")}
          onClose={close}
          confirmDiscard={false}
        >
          {onRoleChange && (
            <div>
              <RoleToggle
                lead={selectedLead}
                onToggle={() => onRoleChange(selectedUserId, selectedLead ? "Member" : "Team_Lead")}
              />
            </div>
          )}
          {removable(selectedUserId, selected.role) && (
            <DangerZone text="Участник пропадёт из состава. Добавить его можно снова.">
              <ConfirmButton
                label="Убрать из состава"
                title="Убрать из состава?"
                description={`${displayName(selected.user)} пропадёт из состава. Добавить можно снова.`}
                confirmLabel="Убрать"
                pendingLabel="Убираем…"
                onConfirm={() => remove(selectedUserId)}
              />
            </DangerZone>
          )}
        </Dialog>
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

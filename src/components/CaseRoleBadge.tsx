import { CASE_ROLE_LABELS, type CaseMemberRole } from "@/types/case";

const ROLE_STYLES: Record<CaseMemberRole, string> = {
  owner: "bg-primary text-white ring-primary",
  collaborator: "bg-white text-primary ring-primary-mid",
};

type CaseRoleBadgeProps = {
  role: CaseMemberRole;
};

export default function CaseRoleBadge({ role }: CaseRoleBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${ROLE_STYLES[role]}`}
    >
      <span className="sr-only">Tu rol: </span>
      {CASE_ROLE_LABELS[role]}
    </span>
  );
}
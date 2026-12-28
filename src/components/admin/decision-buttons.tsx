"use client";

import type { ApprovalStatus } from "@/generated/prisma/enums";
import { ActionButton } from "@/components/ui/action-button";
import { Badge } from "@/components/ui/badge";
import { setRestaurantStatus, setRiderStatus, type Decision } from "@/server/actions";

const choices: Record<ApprovalStatus, [Decision, string][]> = {
  PENDING: [["APPROVED", "Approve"], ["REJECTED", "Reject"]],
  APPROVED: [["SUSPENDED", "Suspend"]],
  SUSPENDED: [["APPROVED", "Restore"]],
  REJECTED: [["APPROVED", "Approve"]],
};

export function DecisionButtons({ kind, id, name, status }: { kind: "restaurant" | "rider"; id: string; name: string; status: ApprovalStatus }) {
  const act = kind === "restaurant" ? setRestaurantStatus : setRiderStatus;
  return (
    <div className="flex gap-2">
      {choices[status].map(([next, label]) => (
        <ActionButton key={next} size="sm" variant={next === "APPROVED" ? "primary" : "outline"} aria-label={`${label} ${name}`} action={() => act(id, next)} confirm={next === "APPROVED" ? undefined : `${label} ${name}?`} success={`${name}: done`}>{label}</ActionButton>
      ))}
    </div>
  );
}

export function ApprovalBadge({ status }: { status: ApprovalStatus }) {
  const tone = { PENDING: "warn", APPROVED: "good", REJECTED: "neutral", SUSPENDED: "bad" } as const;
  return <Badge tone={tone[status]}>{status.charAt(0) + status.slice(1).toLowerCase()}</Badge>;
}

"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import type { Application } from "@/mocks/dashboards";

/** Demo only. Module 12 saves the decision and tells the applicant. */
export function ApprovalList({ initial }: { initial: Application[] }) {
  const [applications, setApplications] = useState(initial);
  const toast = useToast();

  function decide(application: Application, decision: string) {
    setApplications((old) => old.filter((item) => item.id !== application.id));
    toast(`Demo: ${application.name} ${decision}`);
  }

  if (applications.length === 0) return <p className="py-8 text-center text-ink-soft">All applications are reviewed.</p>;
  return (
    <ul className="divide-y divide-line">
      {applications.map((application) => (
        <li key={application.id} className="flex items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
          <div className="min-w-0">
            <p className="font-bold">{application.name}</p>
            <p className="text-sm text-ink-soft">{application.kind}: {application.detail}</p>
            <p className="text-xs text-ink-soft">{application.submitted}</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" aria-label={`Approve ${application.name}`} onClick={() => decide(application, "approved")}><Check /></Button>
            <Button size="sm" variant="outline" aria-label={`Reject ${application.name}`} onClick={() => decide(application, "rejected")}><X /></Button>
          </div>
        </li>
      ))}
    </ul>
  );
}

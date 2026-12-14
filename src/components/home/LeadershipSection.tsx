import React from "react";
import { InstitutionStaff } from "@/types/staff";
import { staffService } from "@/services/staff.service";
import LeadershipContent from "./LeadershipContent";

export default async function LeadershipSection() {
  let allStaff: InstitutionStaff[] = [];

  try {
    const res = await staffService.getPublicStaff({ limit: 100 });
    allStaff = res.data || [];
  } catch {
    allStaff = [];
  }

  return <LeadershipContent initialStaff={allStaff} />;
}

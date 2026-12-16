"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { InstitutionStaff, Shift } from "@/types/staff";
import { staffService } from "@/services/staff.service";
import Container from "@/components/shared/Container";
import SectionHeading from "@/components/shared/SectionHeading";
import StaffCard from "@/components/shared/StaffCard";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Award,
  Clock,
  GraduationCap,
  Users,
} from "lucide-react";

interface LeadershipContentProps {
  initialStaff: InstitutionStaff[];
}

const TARGET_CODES = ["CST", "FOOD", "ENT", "RAC"] as const;
const CARDS_PER_SHIFT = 4;

type ShiftFilter = "ALL" | Shift;

function matchesDepartment(staff: InstitutionStaff, code: string): boolean {
  const upperCode = code.toUpperCase();
  const lowerCode = code.toLowerCase();
  return (
    staff.department?.code?.toUpperCase() === upperCode ||
    Boolean(staff.department?.name?.toLowerCase().includes(lowerCode)) ||
    Boolean(staff.designation?.toLowerCase().includes(lowerCode))
  );
}

function getHeadsForShift(
  staffList: InstitutionStaff[],
  shift: Shift,
  globalUsedIds: Set<string>
): InstitutionStaff[] {
  const result: InstitutionStaff[] = [];

  // 1. Primary pass: match shift + target department codes (prioritizing CHIEF_INSTRUCTOR)
  for (const code of TARGET_CODES) {
    if (result.length >= CARDS_PER_SHIFT) break;

    const chief = staffList.find(
      (s) =>
        !globalUsedIds.has(s.id) &&
        s.shift === shift &&
        s.role === "CHIEF_INSTRUCTOR" &&
        matchesDepartment(s, code)
    );

    if (chief) {
      globalUsedIds.add(chief.id);
      result.push(chief);
      continue;
    }

    const instructor = staffList.find(
      (s) =>
        !globalUsedIds.has(s.id) &&
        s.shift === shift &&
        s.role === "INSTRUCTOR" &&
        matchesDepartment(s, code)
    );

    if (instructor) {
      globalUsedIds.add(instructor.id);
      result.push(instructor);
    }
  }

  // 2. Secondary pass: fill remaining slots for this shift from same shift staff
  if (result.length < CARDS_PER_SHIFT) {
    for (const s of staffList) {
      if (result.length >= CARDS_PER_SHIFT) break;
      if (!globalUsedIds.has(s.id) && s.shift === shift) {
        globalUsedIds.add(s.id);
        result.push(s);
      }
    }
  }

  // 3. Fallback pass: if DB has fewer shift-tagged records, top up up to 4 cards per shift
  if (result.length < CARDS_PER_SHIFT) {
    for (const s of staffList) {
      if (result.length >= CARDS_PER_SHIFT) break;
      if (!globalUsedIds.has(s.id) && s.role !== "PRINCIPAL") {
        globalUsedIds.add(s.id);
        result.push(s);
      }
    }
  }

  return result;
}

export default function LeadershipContent({
  initialStaff,
}: LeadershipContentProps) {
  const [staffList, setStaffList] = useState<InstitutionStaff[]>(initialStaff);
  const [activeShift, setActiveShift] = useState<ShiftFilter>("ALL");

  // Safety net: if SSR returned empty (e.g. cold backend), fetch live data on client
  useEffect(() => {
    if (initialStaff.length > 0) return;
    let mounted = true;
    staffService.getPublicStaff({ limit: 100 }).then((res) => {
      if (mounted && res.data && res.data.length > 0) {
        setStaffList(res.data);
      }
    });
    return () => {
      mounted = false;
    };
  }, [initialStaff]);

  // 1. Identify Principal from real data
  const principal = useMemo(() => {
    return (
      staffList.find(
        (s) =>
          s.role === "PRINCIPAL" ||
          s.designation?.toLowerCase().includes("principal")
      ) || null
    );
  }, [staffList]);

  // 2. Identify up to 8 Department Heads (4 from 1st Shift + 4 from 2nd Shift)
  const { firstShiftHeads, secondShiftHeads } = useMemo(() => {
    const usedIds = new Set<string>();
    if (principal?.id) usedIds.add(principal.id);

    const first = getHeadsForShift(staffList, "FIRST_SHIFT", usedIds);
    const second = getHeadsForShift(staffList, "SECOND_SHIFT", usedIds);

    return { firstShiftHeads: first, secondShiftHeads: second };
  }, [staffList, principal?.id]);

  const allHeads = useMemo(
    () => [...firstShiftHeads, ...secondShiftHeads],
    [firstShiftHeads, secondShiftHeads]
  );

  const visibleHeads = useMemo(() => {
    if (activeShift === "FIRST_SHIFT") return firstShiftHeads;
    if (activeShift === "SECOND_SHIFT") return secondShiftHeads;
    return allHeads;
  }, [activeShift, firstShiftHeads, secondShiftHeads, allHeads]);

  return (
    <section className="py-16 sm:py-24 bg-[#fcfdfc] border-b border-[#e2e8e4]/70 relative overflow-hidden">
      {/* Background radial accent glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <Container size="wide" className="relative z-10">
        <SectionHeading
          badge="Institutional Governance & Faculty"
          title="Leadership & Academic Department Heads"
          subtitle="Guided by seasoned institutional leadership and specialized Chief Instructors steering technical curriculum across Kishoreganj Government Polytechnic Institute's 4 core departments."
          className="mb-10 sm:mb-12"
        />

        {/* A. Featured Principal Profile at Top Center */}
        {principal && (
          <div className="max-w-4xl mx-auto mb-14 sm:mb-20">
            <div className="text-center mb-4 space-y-1">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 shadow-2xs">
                <Award className="w-3.5 h-3.5 text-amber-600" />
                <span>Principal &amp; Head of Institute</span>
              </span>
            </div>
            <StaffCard staff={principal} featured={true} />
          </div>
        )}

        {/* B. Department Heads Grid (1st Shift & 2nd Shift) */}
        <div className="space-y-6 sm:space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#e2e8e4] pb-5">
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-[#0f1f17] flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#0a4b32] shrink-0" />
                <span>Academic Department Heads (Chief Instructors)</span>
              </h3>
              <p className="text-xs sm:text-sm text-[#5a6b62] mt-1">
                Chief instructors overseeing academic labs, BTEB diploma curriculum, and industrial training across 1st &amp; 2nd Shifts.
              </p>
            </div>

            {/* Shift Filter Pills + Directory Link */}
            {/* <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
              <div className="inline-flex items-center p-1 rounded-xl bg-[#eef4f0] border border-[#dce3df]">
                <button
                  type="button"
                  onClick={() => setActiveShift("ALL")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeShift === "ALL"
                      ? "bg-[#0a4b32] text-white shadow-xs"
                      : "text-[#3c4e45] hover:text-[#0a4b32]"
                  }`}
                >
                  All Shifts ({allHeads.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveShift("FIRST_SHIFT")}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeShift === "FIRST_SHIFT"
                      ? "bg-[#0a4b32] text-white shadow-xs"
                      : "text-[#3c4e45] hover:text-[#0a4b32]"
                  }`}
                >
                  <Clock className="w-3 h-3" />
                  <span>1st Shift ({firstShiftHeads.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveShift("SECOND_SHIFT")}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeShift === "SECOND_SHIFT"
                      ? "bg-[#0a4b32] text-white shadow-xs"
                      : "text-[#3c4e45] hover:text-[#0a4b32]"
                  }`}
                >
                  <Clock className="w-3 h-3" />
                  <span>2nd Shift ({secondShiftHeads.length})</span>
                </button>
              </div>

              <Link
                href="/people"
                className="text-xs sm:text-sm font-bold text-[#0a4b32] hover:text-[#073825] inline-flex items-center gap-1.5 transition-colors shrink-0 group"
              >
                <span className="group-hover:underline">Full Staff Directory</span>
                <ArrowRight className="w-4 h-4 text-[#c48b28] group-hover:translate-x-1 transition-transform" />
              </Link>
            </div> */}
          </div>

          {/* 4-Column Responsive Grid (Up to 8 Cards: 4 per shift) */}
          {visibleHeads.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-7 items-stretch">
              {visibleHeads.map((staff) => (
                <StaffCard key={staff.id} staff={staff} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#e2e8e4] bg-white p-8 text-center text-sm text-[#5a6b62]">
              No department head records published for this shift yet.
            </div>
          )}

          {/* View All People CTA Button */}
          <div className="text-center pt-6 sm:pt-8">
            <Button
              asChild
              variant="outline"
              size="lg"
              className="rounded-xl border-[#0a4b32]/30 text-[#0a4b32] hover:bg-[#f0f7f3] hover:border-[#0a4b32] font-bold text-xs sm:text-sm shadow-xs hover:shadow-md transition-all group"
            >
              <Link href="/people" className="inline-flex items-center gap-2.5">
                <Users className="w-4 h-4 text-[#0a4b32]" />
                <span>
                   All Staff  
                  {/* (
                  {staffList.length > 0
                    ? `${staffList.length}+ Personnel`
                    : "Faculty & Officers"}
                  ) */}
                </span>
                <ArrowRight className="w-4 h-4 text-[#c48b28] group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>


     
     
  
      

          </div>
        </div>
      </Container>
    </section>
  );
}
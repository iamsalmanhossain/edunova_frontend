"use client";

import React from "react";
import { Probidhan } from "@/types/probidhan";
import { Card, CardContent } from "@/components/ui/card";

const ORDINAL_SEMESTERS = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];

interface RegulationPrioritiesTableProps {
  probidhans: Probidhan[];
}

export default function RegulationPrioritiesTable({
  probidhans,
}: RegulationPrioritiesTableProps) {
  if (probidhans.length === 0) return null;

  return (
    <Card className="border-[#e2e8e4] rounded-2xl shadow-xs bg-white overflow-hidden">
      <CardContent className="p-3.5 sm:p-6 space-y-3 sm:space-y-4">
        <h3 className="text-sm sm:text-lg font-black text-[#0f1f17]">
          Semester Wise GPA Priorities for Regulations
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-center border-collapse text-xs sm:text-sm min-w-[300px]">
            <thead>
              <tr className="border-b border-[#e2e8e4] text-[#5a6b62] font-semibold">
                <th className="py-2 sm:py-2.5 px-2 sm:px-3">Semester</th>
                {probidhans.map((p) => (
        </div>
      </CardContent>
    </Card>
  );
}

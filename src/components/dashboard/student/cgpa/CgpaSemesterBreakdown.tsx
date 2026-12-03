"use client";

import React from "react";
import { CgpaBreakdownItem } from "@/types/probidhan";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";

export interface SemesterRowData {
  semester: number;
  weight: number;
  item?: CgpaBreakdownItem;
  hasSubmittedRecord: boolean;
}

interface CgpaSemesterBreakdownProps {
  probidhanName?: string;
  rows: SemesterRowData[];
  deletingSemester: number | null;
  onEditSemester: (semester: number, item?: CgpaBreakdownItem) => void;
  onDeleteSemester: (semester: number) => void;
}

function StatusBadge({ item, compact = false }: { item?: CgpaBreakdownItem; compact?: boolean }) {
  const textSize = compact ? "text-[10px]" : "";
  if (!item) {
    return (
      <Badge variant="outline" className={`text-[#5a6b62] border-[#dce3df] ${textSize}`}>
        Pending
      </Badge>
    );
  }
  if (item.isSimulated) {
    return (
      <Badge className={`bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100 ${textSize}`}>
        Simulated
      </Badge>
    );
  }
  if (item.isReferred) {
    return (
      <Badge className={`bg-rose-100 text-rose-700 border-rose-200 hover:bg-rose-100 ${textSize}`}>
        Referred
      </Badge>
    );
  }
  return (
    <Badge className={`bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100 ${textSize}`}>
      Passed
    </Badge>
  );
}

export default function CgpaSemesterBreakdown({
  probidhanName,
  rows,
  deletingSemester,
  onEditSemester,
  onDeleteSemester,
}: CgpaSemesterBreakdownProps) {
  return (
    <Card className="border-[#e2e8e4] rounded-2xl shadow-xs bg-white overflow-hidden">
      <CardHeader className="p-4 sm:p-5 border-b border-[#e2e8e4]">
        <CardTitle className="text-sm sm:text-base font-bold text-[#0f1f17]">
          Semester 1–8 GPA Breakdown
        </CardTitle>
        <p className="text-xs text-[#5a6b62] mt-0.5">
          Add or update your semester-wise GPA to compute your weighted CGPA under Probidhan{" "}
          {probidhanName || ""}.
        </p>
      </CardHeader>

      <CardContent className="p-0">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#f7faf8] border-b border-[#e2e8e4] text-[11px] font-bold uppercase tracking-wider text-[#5a6b62]">
                <th className="py-3 px-5">Semester</th>
                <th className="py-3 px-4">Weight (%)</th>
                <th className="py-3 px-4">GPA</th>
                <th className="py-3 px-4">Weighted Points</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef3f0] text-xs">
              {rows.map(({ semester, weight, item, hasSubmittedRecord }) => (
                <tr key={semester} className="hover:bg-[#fafcfb] transition-colors">
                  <td className="py-3.5 px-5 font-bold text-[#0f1f17]">Semester {semester}</td>
                  <td className="py-3.5 px-4 font-semibold text-[#5a6b62]">{weight}%</td>
                  <td className="py-3.5 px-4 font-black text-[#0f1f17]">
                    {item ? item.gpa.toFixed(2) : "—"}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-[#0a4b32]">
                    {item ? item.weightedPoints.toFixed(3) : "—"}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge item={item} />
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onEditSemester(semester, item)}
                        className="h-7 px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer gap-1"
                      >
                        {hasSubmittedRecord ? (
                          <>
                            <Pencil className="w-3 h-3" /> Edit
                          </>
                        ) : (
                          <>
                            <Plus className="w-3 h-3" /> Add GPA
                          </>
                        )}
                      </Button>
                      {hasSubmittedRecord && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={deletingSemester === semester}
                          onClick={() => onDeleteSemester(semester)}
                          className="h-7 px-2 rounded-lg text-[11px] text-rose-600 border-rose-200 hover:bg-rose-50 cursor-pointer"
                          aria-label={`Remove Semester ${semester} GPA`}
                        >
                          {deletingSemester === semester ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Trash2 className="w-3 h-3" />
                          )}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

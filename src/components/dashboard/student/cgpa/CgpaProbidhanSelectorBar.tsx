"use client";

import React from "react";
import { Probidhan, ProbidhanRef } from "@/types/probidhan";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BookMarked, Eye } from "lucide-react";

interface CgpaProbidhanSelectorBarProps {
  probidhans: Probidhan[];
  activeProbidhan?: ProbidhanRef;
  previewProbidhanId: string;
  isPreviewing: boolean;
  savingProbidhan: boolean;
  onSelectActive: (probidhanId: string) => void;
  onSelectPreview: (probidhanId: string) => void;
}

export default function CgpaProbidhanSelectorBar({
  probidhans,
  activeProbidhan,
  previewProbidhanId,
  isPreviewing,
  savingProbidhan,
  onSelectActive,
  onSelectPreview,
}: CgpaProbidhanSelectorBarProps) {
  return (
    <Card className="border-[#e2e8e4] rounded-2xl shadow-xs bg-white">
      <CardContent className="p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0a4b32] bg-[#0a4b32]/10 px-2.5 py-1 rounded-lg">
                <BookMarked className="w-3.5 h-3.5" />
                Active Probidhan: {activeProbidhan?.name || "N/A"}
              </span>
              {isPreviewing && (
                <Badge className="bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100 text-[11px]">
                  <Eye className="w-3 h-3 mr-1" />
                  Preview Mode (Not Saved)
                </Badge>
              )}
            </div>
            <p className="text-xs text-[#5a6b62]">
              Select your official BTEB Probidhan regulation or temporarily preview how your CGPA compares under another Probidhan.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex items-end gap-2.5 w-full lg:w-auto">
            <div className="flex flex-col gap-1 w-full sm:w-auto">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#5a6b62]">
                My Probidhan
              </label>
              <select
                value={isPreviewing ? "" : activeProbidhan?.id || ""}
                disabled={savingProbidhan || probidhans.length === 0}
                onChange={(e) => onSelectActive(e.target.value)}
                className="h-9 w-full rounded-xl border border-[#dce3df] bg-white px-3 text-xs font-semibold text-[#0f1f17] focus:outline-none focus:ring-2 focus:ring-[#0a4b32]/30"
              >
                <option value="" disabled>
                  {savingProbidhan ? "Saving..." : "Select Probidhan"}
                </option>
                {probidhans.map((p) => (
                  <option key={p.id} value={p.id}>
                    Probidhan {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1 w-full sm:w-auto">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#5a6b62]">
                Preview Another Probidhan
              </label>
              <div className="flex items-center gap-1.5">
                <select
                  value={previewProbidhanId}
                  onChange={(e) => onSelectPreview(e.target.value)}
                  className="h-9 w-full rounded-xl border border-[#dce3df] bg-[#f8faf9] px-3 text-xs font-semibold text-[#0f1f17] focus:outline-none focus:ring-2 focus:ring-[#c48b28]/40 flex-1"
                >
                  <option value="">-- No Preview (Use Active) --</option>
                  {probidhans.map((p) => (
                    <option key={p.id} value={p.id}>
                      Compare: Probidhan {p.name}
                    </option>
                  ))}
                </select>
                {isPreviewing && (
                  <Button
                    size="sm"
                    onClick={() => onSelectActive(previewProbidhanId)}
                    disabled={savingProbidhan}
                    className="h-9 px-3 rounded-xl bg-[#0a4b32] hover:bg-[#073825] text-white text-xs font-bold shrink-0 cursor-pointer"
                  >
                    Apply
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

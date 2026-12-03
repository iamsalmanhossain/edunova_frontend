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
        </div>
      </CardContent>
    </Card>
  );
}

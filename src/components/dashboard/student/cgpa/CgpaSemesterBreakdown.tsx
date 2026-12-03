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
export default function CgpaSemesterBreakdown() { return null; }

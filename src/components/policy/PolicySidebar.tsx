"use client";

import React from "react";
import { FileText } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function PolicySidebar() {
  return (
    <div className="space-y-6">
      <Card className="border border-[#dce3df] bg-white rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <FileText className="w-5 h-5 text-[#c48b28]" />
          <h3 className="text-base font-bold text-[#0f1f17]">
            Quick Compliance Summary
          </h3>
        </div>
      </Card>
    </div>
  );
}

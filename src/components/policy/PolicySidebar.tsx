"use client";

import React from "react";
import { FileText, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { COMPLIANCE_HIGHLIGHTS } from "./policy-data";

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

        <ul className="space-y-3 text-xs sm:text-sm text-[#3c4e45]">
          {COMPLIANCE_HIGHLIGHTS.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="border border-[#0a4b32]/20 bg-gradient-to-br from-[#0a4b32] to-[#073222] text-white rounded-2xl p-5 sm:p-6 shadow-md space-y-4">
        <h3 className="text-base sm:text-lg font-bold">
          Policy &amp; Data Inquiries
        </h3>
        <p className="text-xs text-white/80 leading-relaxed">
          Have questions regarding student data privacy, account recovery, or institutional policies? Reach out to the KIGPI administration desk.
        </p>
      </Card>
    </div>
  );
}

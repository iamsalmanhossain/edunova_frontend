"use client";

import React, { useState } from "react";
import { HelpCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { POLICY_FAQS } from "./policy-data";

export default function PolicyFaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <Card className="border border-[#dce3df] bg-white rounded-2xl p-5 sm:p-7 shadow-xs space-y-4">
      <div className="flex items-center gap-2.5">
        <HelpCircle className="w-5 h-5 text-[#0a4b32]" />
        <h2 className="text-lg font-bold text-[#0f1f17]">
          Frequently Asked Governance Questions
        </h2>
      </div>
      <div className="text-xs text-[#5a6b62]">
        {POLICY_FAQS.length} institutional guidelines available
      </div>
    </Card>
  );
}

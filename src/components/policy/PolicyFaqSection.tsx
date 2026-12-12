"use client";

import React, { useState } from "react";
import { HelpCircle, ChevronDown } from "lucide-react";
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
      <div className="space-y-3">
        {POLICY_FAQS.map((faq, i) => {
          const isOpen = openIdx === i;
          return (
            <div
              key={faq.question}
              className="rounded-xl border border-[#e2e8e4] bg-[#f7faf8] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : i)}
                className="w-full flex items-center justify-between gap-3 p-4 text-left text-xs sm:text-sm font-bold text-[#0f1f17] cursor-pointer hover:bg-[#f0f7f3] transition-colors"
              >
                <span>{faq.question}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#0a4b32] shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-4 pb-4 text-xs sm:text-sm text-[#5a6b62] leading-relaxed border-t border-[#e2e8e4]/70 pt-3">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

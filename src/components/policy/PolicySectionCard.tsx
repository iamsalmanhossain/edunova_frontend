"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PolicySection } from "./policy-data";

interface PolicySectionCardProps {
  section: PolicySection;
}

export default function PolicySectionCard({ section }: PolicySectionCardProps) {
  const Icon = section.icon;

  return (
    <Card
      id={section.id}
      className="border border-[#dce3df] bg-white rounded-2xl p-5 sm:p-7 shadow-xs space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#eef2ef]">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#f0f7f3] border border-[#0a4b32]/15 flex items-center justify-center text-[#0a4b32] shrink-0">
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0f1f17]">
              {section.title}
            </h2>
            <p className="text-xs text-[#5a6b62]">
              KIGPI Digital Governance Standard
            </p>
          </div>
        </div>

        <Badge className="w-fit bg-[#f0f7f3] text-[#0a4b32] border border-[#0a4b32]/20 hover:bg-[#f0f7f3] text-[11px] font-semibold">
          {section.badge}
        </Badge>
      </div>

      <p className="text-xs sm:text-sm text-[#3c4e45] leading-relaxed">
        {section.summary}
      </p>

      <div className="space-y-4">
        {section.points.map((pt) => (
          <div
            key={pt.heading}
            className="p-4 rounded-xl bg-[#f7faf8] border border-[#e2e8e4] space-y-1.5"
          >
            <h3 className="text-xs sm:text-sm font-bold text-[#0f1f17] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#0a4b32] shrink-0" />
              <span>{pt.heading}</span>
            </h3>
            <p className="text-xs sm:text-sm text-[#5a6b62] leading-relaxed pl-6">
              {pt.detail}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}

"use client";

import React from "react";
import { Card } from "@/components/ui/card";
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
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-[#f0f7f3] border border-[#0a4b32]/15 flex items-center justify-center text-[#0a4b32] shrink-0">
          <Icon className="w-5 h-5" />
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-[#0f1f17]">
          {section.title}
        </h2>
      </div>
    </Card>
  );
}

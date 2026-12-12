"use client";

import React from "react";
import { POLICY_SECTIONS } from "./policy-data";

interface PolicyFilterBarProps {
  activeId: string;
  onSelect: (id: string) => void;
}

export default function PolicyFilterBar({
  activeId,
  onSelect,
}: PolicyFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => onSelect("all")}
        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer border ${
          activeId === "all"
            ? "bg-[#0a4b32] text-white border-[#0a4b32] shadow-sm"
            : "bg-white text-[#3c4e45] border-[#dce3df] hover:border-[#0a4b32]/40 hover:text-[#0a4b32]"
        }`}
      >
        All Policies
      </button>

      {POLICY_SECTIONS.map((sec) => {
        const Icon = sec.icon;
        const isActive = activeId === sec.id;
        return (
          <button
            key={sec.id}
            type="button"
            onClick={() => onSelect(sec.id)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer border ${
              isActive
                ? "bg-[#0a4b32] text-white border-[#0a4b32] shadow-sm"
                : "bg-white text-[#3c4e45] border-[#dce3df] hover:border-[#0a4b32]/40 hover:text-[#0a4b32]"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{sec.shortTitle}</span>
          </button>
        );
      })}
    </div>
  );
}

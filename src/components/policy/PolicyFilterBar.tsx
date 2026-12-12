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
    </div>
  );
}

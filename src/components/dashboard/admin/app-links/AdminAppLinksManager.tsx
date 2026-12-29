"use client";

import React, { useState } from "react";
import { Smartphone, Plus, Filter } from "lucide-react";
import { AuthUser } from "@/types/auth";
import { Button } from "@/components/ui/button";

interface AdminAppLinksManagerProps {
  user: AuthUser;
}

export default function AdminAppLinksManager({
  user,
}: AdminAppLinksManagerProps) {
  const [platformFilter, setPlatformFilter] = useState<string>("ALL");
  const [activeFilter, setActiveFilter] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isAdmin = user.role === "ADMIN" || user.role === "SUPER_ADMIN";

  if (!isAdmin) {
    return (
      <div className="bg-white rounded-2xl border border-[#dce3df] p-8 text-center text-sm text-[#5a6b62]">
        Admin privileges required to manage mobile app release links.
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-12" data-modal={isModalOpen}>
      <div className="bg-white border border-[#dce3df] rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#0a4b32] text-white flex items-center justify-center shadow-sm shrink-0">
            <Smartphone className="w-6 h-6 text-[#c48b28]" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#0f1f17]">
              Mobile App Release Links
            </h1>
            <p className="text-xs sm:text-sm text-[#5a6b62] mt-0.5">
              Publish APK download URLs, manage versions, and control the landing page release.
            </p>
          </div>
        </div>

        <Button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="h-10 px-4 rounded-xl bg-[#0a4b32] hover:bg-[#073825] text-white text-xs font-bold gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add App Link</span>
        </Button>
      </div>

      <div className="bg-white border border-[#dce3df] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0f1f17]">
            <Filter className="w-3.5 h-3.5 text-[#0a4b32]" />
            Filters:
          </span>

          <select
            value={platformFilter}
            onChange={(e) => {
              setPlatformFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 px-3 rounded-xl border border-[#dce3df] bg-[#f7faf8] text-xs font-semibold text-[#0f1f17]"
          >
            <option value="ALL">All Platforms</option>
            <option value="ANDROID">ANDROID</option>
            <option value="IOS">IOS</option>
          </select>

          <select
            value={activeFilter}
            onChange={(e) => {
              setActiveFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 px-3 rounded-xl border border-[#dce3df] bg-[#f7faf8] text-xs font-semibold text-[#0f1f17]"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active Only</option>
            <option value="INACTIVE">Inactive Only</option>
          </select>
        </div>

        <span className="text-xs font-semibold text-[#5a6b62]">
          Page {page}
        </span>
      </div>
    </div>
  );
}

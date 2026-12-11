"use client";

import React from "react";
import { CgpaLookupResponse } from "@/types/probidhan";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Loader2, X, UserCheck, AlertCircle, Info } from "lucide-react";

interface RollLookupBarProps {
  rollInput: string;
  loading: boolean;
  lookupData: CgpaLookupResponse | null;
  error: string | null;
  notice: string | null;
  onChangeRoll: (val: string) => void;
  onClear: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function RollLookupBar({
  rollInput,
  loading,
  lookupData,
  error,
  notice,
  onChangeRoll,
  onClear,
  onSubmit,
}: RollLookupBarProps) {
  return (
    <Card className="border-[#e2e8e4] rounded-2xl shadow-xs bg-white">
      <CardContent className="p-3.5 sm:p-5 space-y-2.5 sm:space-y-3">
        <form onSubmit={onSubmit} className="flex flex-col sm:flex-row sm:items-center gap-2">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-[#5a6b62] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              value={rollInput}
              onChange={(e) => onChangeRoll(e.target.value)}
              placeholder="Autofill by Roll (e.g. 6121001)"
              className="h-10 pl-9 pr-9 rounded-xl border-[#dce3df] text-xs sm:text-sm font-medium w-full"
            />
            {(rollInput || lookupData) && (
              <button
                type="button"
                onClick={onClear}
                aria-label="Clear roll lookup"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#5a6b62] hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="h-10 px-4 rounded-xl bg-[#0a4b32] hover:bg-[#073825] text-white text-xs sm:text-sm font-bold cursor-pointer gap-1.5 shrink-0 w-full sm:w-auto"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>{loading ? "Loading..." : "Load Results"}</span>
          </Button>
        </form>

        {lookupData && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <Badge className="bg-emerald-50 text-[#0a4b32] border-emerald-200 hover:bg-emerald-50 text-xs font-bold px-3 py-1 gap-1.5">
              <UserCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="break-words">
                {lookupData.studentName} • Roll: {lookupData.rollNo} • {lookupData.department}
              </span>
            </Badge>
          </div>
        )}

        {notice && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-xs font-medium">
            <Info className="w-4 h-4 shrink-0 text-sky-600" />
            <span>{notice}</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, X } from "lucide-react";

interface SemesterGpaModalProps {
  semester: number | null;
  gpaInput: string;
  isReferredInput: boolean;
  saving: boolean;
  onChangeGpa: (val: string) => void;
  onChangeReferred: (val: boolean) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function SemesterGpaModal({
  semester,
  gpaInput,
  isReferredInput,
  saving,
  onChangeGpa,
  onChangeReferred,
  onClose,
  onSubmit,
}: SemesterGpaModalProps) {
  if (semester === null) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="bg-white rounded-3xl border border-[#dce3df] shadow-2xl w-full max-w-md p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-[#0f1f17]">Semester {semester} GPA</h3>
            <p className="text-xs text-[#5a6b62]">
              Enter your GPA (0.00 – 4.00) for Semester {semester}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="p-1.5 rounded-xl text-[#5a6b62] hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="semester-gpa-input" className="text-xs font-bold">
              Semester GPA (0.00 – 4.00)
            </Label>
            <Input
              id="semester-gpa-input"
              type="number"
              step="0.01"
              min="0"
              max="4"
              required
              placeholder="e.g. 3.65"
              value={gpaInput}
              onChange={(e) => onChangeGpa(e.target.value)}
              className="h-10 rounded-xl"
            />
          </div>

          <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#e2e8e4] bg-[#f8faf9] cursor-pointer">
            <input
              type="checkbox"
              checked={isReferredInput}
              onChange={(e) => onChangeReferred(e.target.checked)}
              className="w-4 h-4 accent-[#0a4b32] rounded"
            />
            <div className="text-xs">
              <span className="font-bold text-[#0f1f17] block">Mark as Referred</span>
              <span className="text-[#5a6b62] text-[11px]">
                Check this if you have a referred subject in this semester.
              </span>
            </div>
          </label>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl text-xs font-semibold cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#0a4b32] hover:bg-[#073825] text-white text-xs font-bold cursor-pointer gap-1.5"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Save Semester GPA
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

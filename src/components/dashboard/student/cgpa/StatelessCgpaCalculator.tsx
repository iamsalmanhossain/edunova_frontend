"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Probidhan, CgpaLookupResponse } from "@/types/probidhan";
import { probidhanService } from "@/services/probidhan.service";
import { ApiClientError } from "@/services/api-client";
import { appToast } from "@/store/useToastStore";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RotateCcw, Share2, Minus, Plus } from "lucide-react";
import RollLookupBar from "./RollLookupBar";
import RegulationPrioritiesTable from "./RegulationPrioritiesTable";

const ORDINAL_SEMESTERS = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];

function createDefaultGpas(): Record<number, string> {
  const initial: Record<number, string> = {};
  for (let s = 1; s <= 8; s++) {
    initial[s] = "4";
  }
  return initial;
}

export default function StatelessCgpaCalculator() {
  const [probidhans, setProbidhans] = useState<Probidhan[]>([]);
  const [selectedProbidhanId, setSelectedProbidhanId] = useState<string>("");
  const [hasManuallySelectedProbidhan, setHasManuallySelectedProbidhan] = useState(false);
  const [semesterGpas, setSemesterGpas] = useState<Record<number, string>>(createDefaultGpas);
  const [apiCgpa, setApiCgpa] = useState<number | null>(null);

  // Roll Number Lookup states
  const [rollInput, setRollInput] = useState<string>("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupData, setLookupData] = useState<CgpaLookupResponse | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupNotice, setLookupNotice] = useState<string | null>(null);
  const [referredSemesters, setReferredSemesters] = useState<Set<number>>(new Set());

  useEffect(() => {
    probidhanService
      .getActiveProbidhansWithSync()
      .then((list) => {
        const sorted = [...list].sort((a, b) => {
          const numA = parseInt(a.name, 10);
          const numB = parseInt(b.name, 10);
          if (!Number.isNaN(numA) && !Number.isNaN(numB) && numA !== numB) {
            return numB - numA;
          }
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });
        setProbidhans(sorted);
        if (sorted.length > 0) {
          setSelectedProbidhanId(sorted[0].id);
        }
      })
      .catch(() => {
        // Ignore initial load error
      });
  }, []);

  const selectedProbidhan = useMemo(
    () => probidhans.find((p) => p.id === selectedProbidhanId) || null,
    [probidhans, selectedProbidhanId]
  );

  const localCgpa = useMemo(() => {
    if (!selectedProbidhan) return 0;
    let total = 0;
    for (let sem = 1; sem <= 8; sem++) {
      const gpa = parseFloat(semesterGpas[sem] || "0");
      const weight = Number(selectedProbidhan.semesterWeights?.[String(sem)] ?? 0);
      if (!Number.isNaN(gpa) && gpa >= 0 && gpa <= 4) {
        total += (gpa * weight) / 100;
      }
    }
    return total;
  }, [semesterGpas, selectedProbidhan]);

  useEffect(() => {
    if (!selectedProbidhanId) return;
    const semesters: Array<{ semester: number; gpa: number }> = [];
    for (let sem = 1; sem <= 8; sem++) {
      const val = parseFloat(semesterGpas[sem] || "");
      if (!Number.isNaN(val) && val >= 0 && val <= 4) {
        semesters.push({ semester: sem, gpa: Number(val.toFixed(2)) });
      }
    }
    if (semesters.length === 0) {
      return;
    }

    const timer = setTimeout(() => {
      probidhanService
        .calculateStatelessCgpa({ probidhanId: selectedProbidhanId, semesters })
        .then((res) => {
          const sum = res.breakdown.reduce(
            (acc, item) => acc + (Number(item.gpa) * Number(item.weight)) / 100,
            0
          );
          setApiCgpa(sum);
        })
        .catch(() => {
          setApiCgpa(null);
        });
    }, 250);

    return () => clearTimeout(timer);
  }, [selectedProbidhanId, semesterGpas]);

  const hasAnyInput = useMemo(
    () => Object.values(semesterGpas).some((v) => v.trim() !== ""),
    [semesterGpas]
  );
  const displayedCgpa = hasAnyInput ? (apiCgpa ?? localCgpa) : 0;

  const handleLookupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedRoll = rollInput.trim();
    setLookupError(null);
    setLookupNotice(null);

    if (!trimmedRoll) {
      setLookupError("rollNo is required");
      return;
    }

    try {
      setLookupLoading(true);
      const data = await probidhanService.lookupResultsByRoll(
        trimmedRoll,
        selectedProbidhanId || undefined
      );
      setLookupData(data);

      if (
        data.probidhan?.id &&
        !hasManuallySelectedProbidhan &&
        probidhans.some((p) => p.id === data.probidhan?.id)
      ) {
        setSelectedProbidhanId(data.probidhan.id);
      }

      if (!data.semesters || data.semesters.length === 0) {
        setReferredSemesters(new Set());
        setLookupNotice(
          "Student found, but no saved semester GPAs yet. You can enter them manually below."
        );
        return;
      }

      const nextGpas = createDefaultGpas();
      const refSet = new Set<number>();
      for (const item of data.semesters) {
        if (item.semester >= 1 && item.semester <= 8) {
          nextGpas[item.semester] = Number(item.gpa).toFixed(2);
          if (item.isReferred) refSet.add(item.semester);
        }
      }
      setSemesterGpas(nextGpas);
      setReferredSemesters(refSet);
      appToast.success(
        `Loaded ${data.semesters.length} semester result(s) for ${data.studentName}.`,
        "Results Loaded"
      );
    } catch (err: unknown) {
      const apiErr = err as ApiClientError;
      if (apiErr?.status === 429) {
        setLookupError("Too many lookup requests. Please wait a moment and try again.");
      } else {
        setLookupError(
          apiErr?.message || "Failed to lookup student results. Please try again."
        );
      }
    } finally {
      setLookupLoading(false);
    }
  };

  const handleClearLookup = () => {
    setRollInput("");
    setLookupData(null);
    setLookupError(null);
    setLookupNotice(null);
    setReferredSemesters(new Set());
  };

  const updateSemesterGpa = (sem: number, raw: string) => {
    if (raw === "") {
      setSemesterGpas((prev) => ({ ...prev, [sem]: "" }));
      return;
    }
    const num = parseFloat(raw);
    if (Number.isNaN(num)) return;
    const clamped = Math.min(4, Math.max(0, num));
    setSemesterGpas((prev) => ({
      ...prev,
      [sem]: raw.endsWith(".") ? raw : String(clamped),
    }));
  };

  const stepSemesterGpa = (sem: number, delta: number) => {
    const current = parseFloat(semesterGpas[sem] || "0");
    const base = Number.isNaN(current) ? 0 : current;
    const next = Math.min(4, Math.max(0, Math.round((base + delta) * 100) / 100));
    setSemesterGpas((prev) => ({
      ...prev,
      [sem]: Number.isInteger(next) ? String(next) : next.toFixed(2),
    }));
  };

  const handleReset = () => {
    setSemesterGpas(createDefaultGpas());
    setReferredSemesters(new Set());
    appToast.success("All semester GPAs reset to 4.00.", "Reset Complete");
  };

  const handleShare = async () => {
    const regName = selectedProbidhan?.name || "2022";
    const summary = `Probidhan ${regName} Final CGPA: ${displayedCgpa.toFixed(2)} / 4.00`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(summary);
        appToast.success("CGPA summary copied to clipboard!", "Copied");
      }
    } catch {
      appToast.info(summary, "CGPA Result");
    }
  };

  const tableProbidhans = useMemo(() => {
    return [...probidhans].sort((a, b) => {
      const numA = parseInt(a.name, 10);
      const numB = parseInt(b.name, 10);
      if (!Number.isNaN(numA) && !Number.isNaN(numB)) return numA - numB;
      return a.name.localeCompare(b.name);
    });
  }, [probidhans]);

  return (
    <div className="space-y-4 sm:space-y-5">
      <RollLookupBar
        rollInput={rollInput}
        loading={lookupLoading}
        lookupData={lookupData}
        error={lookupError}
        notice={lookupNotice}
        onChangeRoll={(val) => {
          setRollInput(val);
          if (lookupError) setLookupError(null);
        }}
        onClear={handleClearLookup}
        onSubmit={handleLookupSubmit}
      />

      {/* Main CGPA Calculator Card */}
      <Card className="border-[#e2e8e4] rounded-2xl shadow-xs bg-white">
        <CardContent className="p-3.5 sm:p-6 space-y-4 sm:space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2.5 sm:space-y-3">
              <div>
                <h2 className="text-lg sm:text-2xl font-black text-[#0f1f17] tracking-tight">
                  CGPA Calculator
                </h2>
                <p className="text-xs sm:text-sm text-[#5a6b62]">
                  Estimate your cumulative grade point average
                </p>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="quick-calc-regulation"
                  className="text-[11px] font-bold uppercase tracking-wider text-[#5a6b62] flex items-center gap-1"
                >
                  <span>REGULATION</span>
                  <span className="text-emerald-600">*</span>
                </label>
                <select
                  id="quick-calc-regulation"
                  value={selectedProbidhanId}
                  onChange={(e) => {
                    setHasManuallySelectedProbidhan(true);
                    setSelectedProbidhanId(e.target.value);
                  }}
                  className="h-9 w-full sm:w-auto sm:min-w-[140px] rounded-xl border border-[#dce3df] bg-white px-3 text-xs font-bold text-[#0f1f17] focus:outline-none focus:ring-2 focus:ring-[#0a4b32]/30"
                >
                  {probidhans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-2.5 sm:gap-3 w-full lg:w-auto">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                  className="h-9 px-3 rounded-xl border-[#dce3df] text-xs font-semibold cursor-pointer gap-1.5 flex-1 sm:flex-initial"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleShare}
                  className="h-9 px-3 rounded-xl border-[#dce3df] text-xs font-semibold cursor-pointer gap-1.5 flex-1 sm:flex-initial"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Share
                </Button>
              </div>

              <div className="rounded-2xl bg-[#009944] text-white px-4 py-2.5 sm:px-5 sm:py-3 shadow-md shadow-emerald-900/15 w-full sm:w-auto sm:min-w-[165px] flex sm:block items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-100 block">
                  FINAL CGPA
                </span>
                <div className="flex items-baseline gap-1 sm:mt-0.5">
                  <span className="text-2xl sm:text-3xl font-black tracking-tight">
                    {displayedCgpa.toFixed(2)}
                  </span>
                  <span className="text-xs font-semibold text-emerald-100">/ 4.00</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
            {Array.from({ length: 8 }, (_, idx) => {
              const sem = idx + 1;
              const weight = selectedProbidhan?.semesterWeights?.[String(sem)] ?? 0;
              const isReferred = referredSemesters.has(sem);
              return (
                <div
                  key={sem}
                  className={`flex items-center justify-between gap-2 sm:gap-3 rounded-2xl border px-3 py-2.5 sm:px-4 sm:py-3 transition-colors ${
                    isReferred
                      ? "border-rose-300 bg-rose-50/40"
                      : "border-[#e2e8e4] bg-[#fcfefd] hover:border-[#0a4b32]/30"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                      <p className="text-xs sm:text-sm font-bold text-[#0f1f17]">
                        {ORDINAL_SEMESTERS[idx]} Semester
                      </p>
                      {isReferred && (
                        <Badge className="bg-rose-100 text-rose-700 border-rose-200 hover:bg-rose-100 text-[10px] px-1.5 py-0">
                          Referred
                        </Badge>
                      )}
                    </div>
                    <p className="text-[11px] sm:text-xs text-[#5a6b62]">{weight} percent</p>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => stepSemesterGpa(sem, -0.05)}
                      aria-label={`Decrease ${ORDINAL_SEMESTERS[idx]} Semester GPA`}
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#dce3df] bg-white hover:bg-[#f4f7f5] flex items-center justify-center text-[#0f1f17] cursor-pointer transition-colors"
                    >
                      <Minus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    </button>

                    <input
                      type="number"
                      min={0}
                      max={4}
                      step={0.01}
                      value={semesterGpas[sem] ?? ""}
                      onChange={(e) => updateSemesterGpa(sem, e.target.value)}
                      className="w-14 sm:w-16 h-8 sm:h-9 rounded-full border border-[#dce3df] bg-white text-center text-xs sm:text-sm font-bold text-[#0f1f17] focus:outline-none focus:ring-2 focus:ring-[#0a4b32]/30"
                    />

                    <button
                      type="button"
                      onClick={() => stepSemesterGpa(sem, 0.05)}
                      aria-label={`Increase ${ORDINAL_SEMESTERS[idx]} Semester GPA`}
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#dce3df] bg-white hover:bg-[#f4f7f5] flex items-center justify-center text-[#0f1f17] cursor-pointer transition-colors"
                    >
                      <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <RegulationPrioritiesTable probidhans={tableProbidhans} />
    </div>
  );
}

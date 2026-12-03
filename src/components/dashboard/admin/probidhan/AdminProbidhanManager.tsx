"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { AuthUser } from "@/types/auth";
import { Probidhan, SemesterWeights } from "@/types/probidhan";
import { probidhanService } from "@/services/probidhan.service";
import { appToast } from "@/store/useToastStore";
import { appConfirm } from "@/store/useConfirmStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookMarked,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  Loader2,
  X,
  CheckCircle2,
  AlertCircle,
  Power,
} from "lucide-react";

interface AdminProbidhanManagerProps {
  user: AuthUser;
}

const DEFAULT_WEIGHTS: SemesterWeights = {
  "1": 5,
  "2": 5,
  "3": 10,
  "4": 10,
  "5": 20,
  "6": 20,
  "7": 20,
  "8": 10,
};

export default function AdminProbidhanManager({}: AdminProbidhanManagerProps) {
  const [probidhans, setProbidhans] = useState<Probidhan[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modal state (Create / Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Probidhan | null>(null);
  const [nameInput, setNameInput] = useState("");
  const [isActiveInput, setIsActiveInput] = useState(true);
  const [weightsInput, setWeightsInput] = useState<SemesterWeights>({ ...DEFAULT_WEIGHTS });
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadProbidhans = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await probidhanService.adminGetAllProbidhans();
      setProbidhans(res.probidhans || []);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load Probidhans";
      appToast.error(msg, "Load Failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    probidhanService
      .adminGetAllProbidhans()
      .then((res) => {
        if (active) setProbidhans(res.probidhans || []);
      })
      .catch((err: unknown) => {
        if (!active) return;
        const msg = err instanceof Error ? err.message : "Failed to load Probidhans";
        appToast.error(msg, "Load Failed");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadProbidhans(true);
    setIsRefreshing(false);
  };

  const weightSum = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => {
      const val = Number(weightsInput[String(i + 1)] ?? 0);
      return Number.isNaN(val) ? 0 : val;
    }).reduce((acc, cur) => acc + cur, 0);
  }, [weightsInput]);

  const isSumValid = Math.abs(weightSum - 100) < 0.001;

  const openCreateModal = () => {
    setEditingItem(null);
    setNameInput("");
    setIsActiveInput(true);
    setWeightsInput({ ...DEFAULT_WEIGHTS });
    setIsModalOpen(true);
  };

  const openEditModal = (item: Probidhan) => {
    setEditingItem(item);
    setNameInput(item.name);
    setIsActiveInput(item.isActive);
    const normalized: SemesterWeights = {};
    for (let s = 1; s <= 8; s++) {
      normalized[String(s)] = Number(item.semesterWeights?.[String(s)] ?? 0);
    }
    setWeightsInput(normalized);
    setIsModalOpen(true);
  };

  const handleWeightChange = (semKey: string, rawVal: string) => {
    const parsed = rawVal === "" ? 0 : Number(rawVal);
    setWeightsInput((prev) => ({
      ...prev,
      [semKey]: Number.isNaN(parsed) ? 0 : Math.max(0, Math.min(100, parsed)),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      appToast.warning("Please enter a Probidhan name (e.g. 2022).", "Validation Error");
      return;
    }
    if (!isSumValid) {
      appToast.warning(
        `Total semester weights must equal exactly 100% (currently ${weightSum}%).`,
        "Invalid Weightage Sum"
      );
      return;
    }

    try {
      setSaving(true);
      if (editingItem) {
        const res = await probidhanService.adminUpdateProbidhan(editingItem.id, {
          name: nameInput.trim(),
          isActive: isActiveInput,
          semesterWeights: weightsInput,
        });
        appToast.success(
          res.message || "Probidhan updated successfully",
          `Updated (v${res.probidhan?.version ?? editingItem.version + 1})`
        );
      } else {
        const res = await probidhanService.adminCreateProbidhan({
          name: nameInput.trim(),
          isActive: isActiveInput,
          semesterWeights: weightsInput,
        });
        appToast.success(res.message || "Probidhan created successfully", "Probidhan Created");
      }
      setIsModalOpen(false);
      await loadProbidhans(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save Probidhan";
      appToast.error(msg, "Save Failed");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item: Probidhan) => {
    try {
      setTogglingId(item.id);
      const res = await probidhanService.adminUpdateProbidhan(item.id, {
        isActive: !item.isActive,
      });
      await loadProbidhans(true);
      appToast.success(
        res.message || `Probidhan "${item.name}" status updated`,
        item.isActive ? "Deactivated" : "Activated"
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update Probidhan status";
      appToast.error(msg, "Update Failed");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeactivate = async (item: Probidhan) => {
    const confirmed = await appConfirm({
      title: `Deactivate Probidhan "${item.name}"`,
      message: `Are you sure you want to deactivate Probidhan "${item.name}"? Existing student records will be preserved, but it will no longer appear in active selection dropdowns.`,
      confirmText: "Deactivate",
      variant: "destructive",
    });
    if (!confirmed) return;

    try {
      setDeletingId(item.id);
      const res = await probidhanService.adminDeleteProbidhan(item.id);
      await loadProbidhans(true);
      appToast.success(res.message || "Probidhan deactivated successfully", "Deactivated");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to deactivate Probidhan";
      appToast.error(msg, "Delete Failed");
    } finally {
      setDeletingId(null);
    }
  };

  const formatUpdatedAt = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-12 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#073825] via-[#0a4b32] to-[#042417] text-white p-5 sm:p-6 shadow-lg shadow-[#0a4b32]/10 border border-[#0d593c]">
        <div className="pointer-events-none absolute -right-12 -top-12 w-48 h-48 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-8 -bottom-8 w-40 h-40 rounded-full bg-[#c48b28]/15 blur-2xl" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/12 text-white text-[11px] font-semibold border border-white/15">
              <BookMarked className="w-3.5 h-3.5 text-[#c48b28]" />
              <span>BTEB Regulation Engine</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              Probidhan &amp; Weightage Management
            </h1>
            <p className="text-xs text-emerald-100/80 max-w-xl">
              Configure semester-wise CGPA weightage regulations (1st–8th semester totaling 100%). Updates automatically increment Probidhan versions and sync to student portals.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="h-9 px-3 rounded-xl border-white/25 bg-white/12 hover:bg-white/20 text-white text-xs font-bold cursor-pointer gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button
              size="sm"
              onClick={openCreateModal}
              className="h-9 px-3.5 rounded-xl bg-[#c48b28] hover:bg-[#b07b20] text-white text-xs font-bold cursor-pointer gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              New Probidhan
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : probidhans.length === 0 ? (
        <Card className="border-[#e2e8e4] rounded-2xl bg-white">
          <CardContent className="p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#0a4b32]/10 text-[#0a4b32] flex items-center justify-center mx-auto">
              <BookMarked className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#0f1f17]">No Probidhans Configured</h3>
            <p className="text-xs text-[#5a6b62] max-w-md mx-auto">
              Create your first BTEB Probidhan regulation (such as 2022 or 2016) so students can track their weighted CGPA.
            </p>
            <Button
              onClick={openCreateModal}
              className="rounded-xl bg-[#0a4b32] hover:bg-[#073825] text-white text-xs font-bold cursor-pointer gap-1.5"
            >
              <Plus className="w-4 h-4" /> Create First Probidhan
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-[#e2e8e4] rounded-2xl shadow-xs bg-white overflow-hidden">
          <CardHeader className="p-4 sm:p-5 border-b border-[#e2e8e4]">
            <CardTitle className="text-sm sm:text-base font-bold text-[#0f1f17]">
              Configured Probidhan Regulations ({probidhans.length})
            </CardTitle>
          </CardHeader>

          <CardContent className="p-0">
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f7faf8] border-b border-[#e2e8e4] text-[11px] font-bold uppercase tracking-wider text-[#5a6b62]">
                    <th className="py-3 px-5">Probidhan</th>
                    <th className="py-3 px-4">Version</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Semester Weights (1–8)</th>
                    <th className="py-3 px-4">Updated</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef3f0] text-xs">
                  {probidhans.map((item) => (
                    <tr key={item.id} className="hover:bg-[#fafcfb] transition-colors">
                      <td className="py-4 px-5 font-black text-[#0f1f17] text-sm">
                        Probidhan {item.name}
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant="outline" className="font-mono text-[11px] border-[#dce3df]">
                          v{item.version}
                        </Badge>
                      </td>
                      <td className="py-4 px-4">
                        {item.isActive ? (
                          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100">
                            Active
                          </Badge>
                        ) : (
                          <Badge className="bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-100">
                            Inactive
                          </Badge>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex flex-wrap gap-1.5 max-w-md">
                          {Array.from({ length: 8 }, (_, idx) => {
                            const sem = String(idx + 1);
                            const w = item.semesterWeights?.[sem] ?? 0;
                            return (
                              <span
                                key={sem}
                                className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#f4f7f5] border border-[#e2e8e4] text-[11px] font-semibold text-[#0f1f17]"
                              >
                                S{sem}: <span className="text-[#0a4b32] ml-0.5">{w}%</span>
                              </span>
                            );
                          })}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-[#5a6b62]">
                        {formatUpdatedAt(item.updatedAt)}
                      </td>
                      <td className="py-4 px-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={togglingId === item.id}
                            onClick={() => handleToggleActive(item)}
                            className="h-8 px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer gap-1"
                            title={item.isActive ? "Deactivate" : "Activate"}
                          >
                            {togglingId === item.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Power className="w-3.5 h-3.5" />
                            )}
                            {item.isActive ? "Disable" : "Enable"}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(item)}
                            className="h-8 px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer gap-1"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Edit
                          </Button>
                          {item.isActive && (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={deletingId === item.id}
                              onClick={() => handleDeactivate(item)}
                              className="h-8 px-2.5 rounded-lg text-[11px] text-rose-600 border-rose-200 hover:bg-rose-50 cursor-pointer"
                              aria-label={`Deactivate Probidhan ${item.name}`}
                            >
                              {deletingId === item.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="w-3.5 h-3.5" />
                              )}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Card List */}
            <div className="lg:hidden divide-y divide-[#eef3f0]">
              {probidhans.map((item) => (
                <div key={item.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-black text-[#0f1f17]">
                          Probidhan {item.name}
                        </h3>
                        <Badge variant="outline" className="font-mono text-[10px] border-[#dce3df]">
                          v{item.version}
                        </Badge>
                        {item.isActive ? (
                          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-[10px]">
                            Active
                          </Badge>
                        ) : (
                          <Badge className="bg-slate-100 text-slate-600 border-slate-200 text-[10px]">
                            Inactive
                          </Badge>
                        )}
                      </div>
                      <p className="text-[11px] text-[#5a6b62] mt-0.5">
                        Updated {formatUpdatedAt(item.updatedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {Array.from({ length: 8 }, (_, idx) => {
                      const sem = String(idx + 1);
                      const w = item.semesterWeights?.[sem] ?? 0;
                      return (
                        <div
                          key={sem}
                          className="px-2 py-1.5 rounded-lg bg-[#f7faf8] border border-[#e2e8e4] text-center"
                        >
                          <span className="text-[10px] text-[#5a6b62] block">Sem {sem}</span>
                          <span className="text-xs font-bold text-[#0a4b32]">{w}%</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={togglingId === item.id}
                      onClick={() => handleToggleActive(item)}
                      className="h-8 px-3 rounded-xl text-xs font-semibold cursor-pointer gap-1 flex-1"
                    >
                      <Power className="w-3.5 h-3.5" />
                      {item.isActive ? "Disable" : "Enable"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditModal(item)}
                      className="h-8 px-3 rounded-xl text-xs font-semibold cursor-pointer gap-1 flex-1"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </Button>
                    {item.isActive && (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={deletingId === item.id}
                        onClick={() => handleDeactivate(item)}
                        className="h-8 px-3 rounded-xl text-xs text-rose-600 border-rose-200 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) {
              setIsModalOpen(false);
            }
          }}
        >
          <div className="bg-white rounded-3xl border border-[#dce3df] shadow-2xl w-full max-w-lg p-6 space-y-5 my-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-[#0f1f17]">
                  {editingItem ? `Edit Probidhan ${editingItem.name}` : "Create New Probidhan"}
                </h3>
                <p className="text-xs text-[#5a6b62]">
                  {editingItem
                    ? `Current version: v${editingItem.version}. Saving will auto-increment the version.`
                    : "Define semester 1–8 weights totaling exactly 100%."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                disabled={saving}
                className="p-1.5 rounded-xl text-[#5a6b62] hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                <div className="space-y-1.5">
                  <Label htmlFor="probidhan-name" className="text-xs font-bold">
                    Probidhan Name / Year
                  </Label>
                  <Input
                    id="probidhan-name"
                    type="text"
                    required
                    placeholder="e.g. 2022"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>

                <label className="flex items-center gap-2.5 h-10 px-3 rounded-xl border border-[#e2e8e4] bg-[#f8faf9] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActiveInput}
                    onChange={(e) => setIsActiveInput(e.target.checked)}
                    className="w-4 h-4 accent-[#0a4b32] rounded"
                  />
                  <span className="text-xs font-bold text-[#0f1f17]">
                    Active Regulation
                  </span>
                </label>
              </div>

              {/* 8 Semester Weight Inputs */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold">Semester Weightages (%)</Label>
                  <button
                    type="button"
                    onClick={() => setWeightsInput({ ...DEFAULT_WEIGHTS })}
                    className="text-[11px] font-semibold text-[#0a4b32] hover:underline cursor-pointer"
                  >
                    Apply 2022 Standard
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {Array.from({ length: 8 }, (_, idx) => {
                    const semKey = String(idx + 1);
                    return (
                      <div key={semKey} className="space-y-1">
                        <Label
                          htmlFor={`weight-sem-${semKey}`}
                          className="text-[11px] font-semibold text-[#5a6b62]"
                        >
                          Sem {semKey} (%)
                        </Label>
                        <Input
                          id={`weight-sem-${semKey}`}
                          type="number"
                          min={0}
                          max={100}
                          step="any"
                          required
                          value={weightsInput[semKey] ?? 0}
                          onChange={(e) => handleWeightChange(semKey, e.target.value)}
                          className="h-9 rounded-xl text-center font-bold text-xs"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Live Sum = 100% Progress & Validation Bar */}
              <div className="p-3.5 rounded-2xl border border-[#e2e8e4] bg-[#f8faf9] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0f1f17] flex items-center gap-1.5">
                    {isSumValid ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-600" />
                    )}
                    Total Weightage Sum
                  </span>
                  <span
                    className={`font-black ${
                      isSumValid ? "text-emerald-700" : "text-rose-600"
                    }`}
                  >
                    {weightSum}% / 100%
                  </span>
                </div>

                <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      isSumValid
                        ? "bg-emerald-600"
                        : weightSum > 100
                        ? "bg-rose-500"
                        : "bg-amber-500"
                    }`}
                    style={{ width: `${Math.min(100, Math.max(0, weightSum))}%` }}
                  />
                </div>

                {!isSumValid && (
                  <p className="text-[11px] text-rose-600 font-medium">
                    Sum must equal exactly 100% to save ({weightSum > 100 ? `${weightSum - 100}% over` : `${100 - weightSum}% remaining`}).
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  disabled={saving}
                  className="rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving || !isSumValid || !nameInput.trim()}
                  className="rounded-xl bg-[#0a4b32] hover:bg-[#073825] text-white text-xs font-bold cursor-pointer gap-1.5 disabled:opacity-50"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {editingItem ? "Save Changes" : "Create Probidhan"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

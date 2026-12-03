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

export default function AdminProbidhanManager({ user: _user }: AdminProbidhanManagerProps) {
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
    loadProbidhans();
  }, [loadProbidhans]);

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
  return null;
}

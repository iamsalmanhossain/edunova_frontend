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
  return null;
}

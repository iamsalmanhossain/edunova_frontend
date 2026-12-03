"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { AuthUser } from "@/types/auth";
import {
  Probidhan,
  StudentPerformanceResponse,
  CgpaBreakdownItem,
} from "@/types/probidhan";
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
  Award,
  TrendingUp,
  TrendingDown,
  Minus,
  Sliders,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  X,
  RefreshCw,
  Sparkles,
  BookMarked,
} from "lucide-react";

interface StudentCgpaPerformanceProps {
  user: AuthUser;
}

export default function StudentCgpaPerformance({ user }: StudentCgpaPerformanceProps) {
  const [probidhans, setProbidhans] = useState<Probidhan[]>([]);
  const [performance, setPerformance] = useState<StudentPerformanceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Simulator & Preview state
  const [simulated8thGpa, setSimulated8thGpa] = useState<number>(4.0);
  const [debouncedSimGpa, setDebouncedSimGpa] = useState<number>(4.0);
  const [previewProbidhanId, setPreviewProbidhanId] = useState<string>("");
  const [savingProbidhan, setSavingProbidhan] = useState(false);

  // Upsert Semester GPA Modal state
  const [editingSemester, setEditingSemester] = useState<number | null>(null);
  const [gpaInput, setGpaInput] = useState<string>("");
  const [isReferredInput, setIsReferredInput] = useState<boolean>(false);
  const [savingSemesterGpa, setSavingSemesterGpa] = useState(false);
  const [deletingSemester, setDeletingSemester] = useState<number | null>(null);

  // Debounce slider changes so we don't spam the API while dragging
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSimGpa(simulated8thGpa);
    }, 250);
    return () => clearTimeout(timer);
  }, [simulated8thGpa]);

  const loadProbidhans = useCallback(async () => {
    try {
      const list = await probidhanService.getActiveProbidhansWithSync();
      setProbidhans(list);
    } catch {
      // Fallback handled if empty
    }
  }, []);

  const loadPerformance = useCallback(
  return null;
}

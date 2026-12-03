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
export default function AdminProbidhanManager({ user: _user }: AdminProbidhanManagerProps) {
  return null;
}

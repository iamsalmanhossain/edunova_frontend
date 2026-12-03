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
  return null;
}

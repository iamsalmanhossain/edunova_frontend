"use client";

import React, { useSyncExternalStore } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { authService } from "@/services/auth.service";
import StudentCgpaPerformance from "@/components/dashboard/student/results/StudentCgpaPerformance";
import StatelessCgpaCalculator from "@/components/dashboard/student/cgpa/StatelessCgpaCalculator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Award, BarChart3, Calculator } from "lucide-react";

const emptySubscribe = () => () => {};

export default function StudentCgpaPage() {
  const storeUser = useAuthStore((state) => state.user);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const user = mounted ? storeUser || authService.getCurrentUser() : null;

  if (!mounted || !user) {
    return (
      <div className="space-y-4 max-w-7xl mx-auto">
        <Skeleton className="h-32 rounded-3xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-3.5 sm:space-y-5 max-w-7xl mx-auto pb-10 sm:pb-12 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#073825] via-[#0a4b32] to-[#042417] text-white p-4 sm:p-6 shadow-lg shadow-[#0a4b32]/10 border border-[#0d593c]">
        <div className="pointer-events-none absolute -right-12 -top-12 w-48 h-48 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-8 -bottom-8 w-40 h-40 rounded-full bg-[#c48b28]/15 blur-2xl" />

        <div className="relative z-10 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/12 text-white text-[11px] font-semibold border border-white/15">
            <Award className="w-3.5 h-3.5 text-[#c48b28]" />
            <span>Dynamic Probidhan &amp; CGPA Engine</span>
          </div>
          <h1 className="text-lg sm:text-2xl font-black tracking-tight">
            CGPA Calculator
          </h1>
          <p className="text-[11px] sm:text-xs text-emerald-100/80 max-w-2xl leading-relaxed">
            Manage your semester 1–8 GPAs, switch or compare BTEB Probidhan regulations, simulate your 8th-semester target GPA, and run quick stateless CGPA calculations.
          </p>
        </div>
      </div>

      {/* Dedicated Tabs: Saved Academic Performance vs Stateless Calculator */}
      <Tabs defaultValue="performance" className="w-full">
        <TabsList className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex h-auto p-1 rounded-xl bg-[#eef4f0] border border-[#dce3df]">
          <TabsTrigger
            value="performance"
            className="rounded-lg px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-bold gap-1.5 cursor-pointer truncate"
          >
            <BarChart3 className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">My CGPA</span>
          </TabsTrigger>
          <TabsTrigger
            value="calculator"
            className="rounded-lg px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-bold gap-1.5 cursor-pointer truncate"
          >
            <Calculator className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">Quick Calculator</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="mt-4">
          <StudentCgpaPerformance user={user} />
        </TabsContent>

        <TabsContent value="calculator" className="mt-4">
          <StatelessCgpaCalculator />
        </TabsContent>
      </Tabs>
    </div>
  );
}

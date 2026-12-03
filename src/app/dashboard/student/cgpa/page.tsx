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
  return null;
}

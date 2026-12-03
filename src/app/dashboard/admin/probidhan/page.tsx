"use client";

import React, { useSyncExternalStore } from "react";
import AdminProbidhanManager from "@/components/dashboard/admin/probidhan/AdminProbidhanManager";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/store/useAuthStore";
import { authService } from "@/services/auth.service";

const emptySubscribe = () => () => {};

export default function AdminProbidhanPage() {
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

  return <AdminProbidhanManager user={user} />;
}

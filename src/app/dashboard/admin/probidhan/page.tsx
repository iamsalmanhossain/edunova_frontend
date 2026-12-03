"use client";

import React, { useState, useEffect } from "react";
import AdminProbidhanManager from "@/components/dashboard/admin/probidhan/AdminProbidhanManager";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/store/useAuthStore";
import { authService } from "@/services/auth.service";
import { AuthUser } from "@/types/auth";

export default function AdminProbidhanPage() {
  const storeUser = useAuthStore((state) => state.user);
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    setMounted(true);
    const currentUser = storeUser || authService.getCurrentUser();
    setUser(currentUser);
  }, [storeUser]);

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

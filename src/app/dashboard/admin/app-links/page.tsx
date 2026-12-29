"use client";

import React from "react";
import AdminAppLinksManager from "@/components/dashboard/admin/app-links/AdminAppLinksManager";
import { useAuthStore } from "@/store/useAuthStore";
import { authService } from "@/services/auth.service";

export default function AdminAppLinksPage() {
  const storeUser = useAuthStore((state) => state.user);
  const user =
    storeUser || (typeof window !== "undefined" ? authService.getCurrentUser() : null);

  if (!user) return null;

  return <AdminAppLinksManager user={user} />;
}

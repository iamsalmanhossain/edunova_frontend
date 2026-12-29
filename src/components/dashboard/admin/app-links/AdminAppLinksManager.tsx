"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Smartphone,
  Plus,
  Filter,
  RefreshCw,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  XCircle,
  Pencil,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Pagination from "@/components/ui/pagination";
import AppLinkFormModal from "./AppLinkFormModal";
import { AuthUser } from "@/types/auth";
import { AppLink } from "@/types/app-link";
import { appLinkService } from "@/services/app-link.service";
import { appToast } from "@/store/useToastStore";
import { appConfirm } from "@/store/useConfirmStore";
import { Button } from "@/components/ui/button";

interface AdminAppLinksManagerProps {
  user: AuthUser;
}

export default function AdminAppLinksManager({
  user,
}: AdminAppLinksManagerProps) {
  const [items, setItems] = useState<AppLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [platformFilter, setPlatformFilter] = useState<string>("ALL");
  const [activeFilter, setActiveFilter] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AppLink | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const isAdmin = user.role === "ADMIN" || user.role === "SUPER_ADMIN";

  const handleCopyUrl = (item: AppLink) => {
    navigator.clipboard.writeText(item.downloadUrl);
    setCopiedId(item.id);
    appToast.success("Download URL copied to clipboard.");
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleMarkLatest = async (item: AppLink) => {
    try {
      setBusyId(item.id);
      await appLinkService.updateAppLink(item.id, { isLatest: true });
      appToast.success(`${item.versionName} marked as Latest release.`);
      await fetchAppLinks();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to mark as latest";
      appToast.error(msg);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: AppLink) => {
    const confirmed = await appConfirm({
      title: "Delete App Release",
      message: `Are you sure you want to delete ${item.versionName} (${item.platform})? This action cannot be undone.`,
      confirmText: "Delete",
      variant: "destructive",
    });
    if (!confirmed) return;

    try {
      setBusyId(item.id);
      await appLinkService.deleteAppLink(item.id);
      appToast.success("App link deleted successfully.");
      await fetchAppLinks();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to delete app link";
      appToast.error(msg);
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleActive = async (item: AppLink) => {
    try {
      setBusyId(item.id);
      await appLinkService.updateAppLink(item.id, { isActive: !item.isActive });
      appToast.success(
        `${item.versionName} is now ${!item.isActive ? "Active" : "Inactive"}.`
      );
      await fetchAppLinks();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to update status";
      appToast.error(msg);
    } finally {
      setBusyId(null);
    }
  };

  const fetchAppLinks = useCallback(async () => {
    try {
      setLoading(true);
      const res = await appLinkService.getAppLinks({
        page,
        limit: 10,
        platform: platformFilter !== "ALL" ? platformFilter : undefined,
        isActive:
          activeFilter === "ACTIVE"
            ? true
            : activeFilter === "INACTIVE"
            ? false
            : undefined,
      });
      setItems(res.data || []);
      setMeta(res.meta);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to load app links";
      appToast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [page, platformFilter, activeFilter]);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    appLinkService
      .getAppLinks({
        page,
        limit: 10,
        platform: platformFilter !== "ALL" ? platformFilter : undefined,
        isActive:
          activeFilter === "ACTIVE"
            ? true
            : activeFilter === "INACTIVE"
            ? false
            : undefined,
      })
      .then((res) => {
        if (!active) return;
        setItems(res.data || []);
        setMeta(res.meta);
      })
      .catch((err: unknown) => {
        if (!active) return;
        const msg =
          err instanceof Error ? err.message : "Failed to load app links";
        appToast.error(msg);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAdmin, page, platformFilter, activeFilter]);

  if (!isAdmin) {
    return (
      <div className="bg-white rounded-2xl border border-[#dce3df] p-8 text-center text-sm text-[#5a6b62]">
        Admin privileges required to manage mobile app release links.
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-12">
      <div className="bg-white border border-[#dce3df] rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#0a4b32] text-white flex items-center justify-center shadow-sm shrink-0">
            <Smartphone className="w-6 h-6 text-[#c48b28]" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#0f1f17]">
              Mobile App Release Links
            </h1>
            <p className="text-xs sm:text-sm text-[#5a6b62] mt-0.5">
              Publish APK download URLs, manage versions, and control the landing page release.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={fetchAppLinks}
            disabled={loading}
            className="h-10 px-3 rounded-xl border-[#dce3df] text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
          <Button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setIsModalOpen(true);
            }}
            className="h-10 px-4 rounded-xl bg-[#0a4b32] hover:bg-[#073825] text-white text-xs font-bold gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add App Link</span>
          </Button>
        </div>
      </div>

      <div className="bg-white border border-[#dce3df] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0f1f17]">
            <Filter className="w-3.5 h-3.5 text-[#0a4b32]" />
            Filters:
          </span>

          <select
            value={platformFilter}
            onChange={(e) => {
              setPlatformFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 px-3 rounded-xl border border-[#dce3df] bg-[#f7faf8] text-xs font-semibold text-[#0f1f17]"
          >
            <option value="ALL">All Platforms</option>
            <option value="ANDROID">ANDROID</option>
            <option value="IOS">IOS</option>
          </select>

          <select
            value={activeFilter}
            onChange={(e) => {
              setActiveFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 px-3 rounded-xl border border-[#dce3df] bg-[#f7faf8] text-xs font-semibold text-[#0f1f17]"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active Only</option>
            <option value="INACTIVE">Inactive Only</option>
          </select>
        </div>

        <span className="text-xs font-semibold text-[#5a6b62]">
          {meta.total} total release{meta.total === 1 ? "" : "s"}
        </span>
      </div>

      <div className="bg-white border border-[#dce3df] rounded-2xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-14 rounded-xl bg-[#f4f6f5]" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Smartphone className="w-10 h-10 text-[#5a6b62]/40 mx-auto" />
            <p className="text-sm font-bold text-[#0f1f17]">
              No app release links found
            </p>
            <p className="text-xs text-[#5a6b62]">
              Click &ldquo;Add App Link&rdquo; to publish your first mobile build.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f7faf8] border-b border-[#e2e8e4] text-[11px] font-bold uppercase tracking-wider text-[#5a6b62]">
                  <th className="py-3.5 px-4">Version &amp; Platform</th>
                  <th className="py-3.5 px-4">Download URL</th>
                  <th className="py-3.5 px-4">Release Notes</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Updated</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef2ef] text-xs">
                {items.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#f7faf8]/60 transition-colors"
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-[#0f1f17]">
                          {item.versionName}
                        </span>
                        <Badge
                          variant="outline"
                          className="text-[10px] font-semibold border-[#dce3df] text-[#3c4e45]"
                        >
                          {item.platform}
                        </Badge>
                        {item.isLatest && (
                          <Badge className="bg-[#fef8ec] text-[#c48b28] border border-[#c48b28]/30 hover:bg-[#fef8ec] text-[10px] font-bold gap-1">
                            <Sparkles className="w-3 h-3" />
                            Latest
                          </Badge>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 max-w-[260px]">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="truncate text-[#3c4e45] font-mono text-[11px]"
                          title={item.downloadUrl}
                        >
                          {item.downloadUrl}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyUrl(item)}
                          title="Copy URL"
                          className="p-1 rounded-md hover:bg-[#eef4f0] text-[#5a6b62] hover:text-[#0a4b32] shrink-0 cursor-pointer"
                        >
                          {copiedId === item.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <a
                          href={item.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open URL"
                          className="p-1 rounded-md hover:bg-[#eef4f0] text-[#5a6b62] hover:text-[#0a4b32] shrink-0"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 max-w-[220px]">
                      <p
                        className="text-[#5a6b62] line-clamp-2"
                        title={item.releaseNotes || ""}
                      >
                        {item.releaseNotes || "—"}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => handleToggleActive(item)}
                        title="Click to toggle active status"
                        className="cursor-pointer"
                      >
                        {item.isActive ? (
                          <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 text-[11px] font-semibold gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Active
                          </Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200 text-[11px] font-semibold gap-1">
                            <XCircle className="w-3 h-3" />
                            Inactive
                          </Badge>
                        )}
                      </button>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap text-[#5a6b62]">
                      {new Date(item.updatedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
                        {!item.isLatest && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={busyId === item.id}
                            onClick={() => handleMarkLatest(item)}
                            className="h-8 px-2.5 text-[11px] font-semibold rounded-lg border-[#c48b28]/40 text-[#c48b28] hover:bg-[#fef8ec] cursor-pointer"
                          >
                            Set Latest
                          </Button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setEditingItem(item);
                            setIsModalOpen(true);
                          }}
                          title="Edit release"
                          className="p-1.5 rounded-lg text-gray-500 hover:text-[#0a4b32] hover:bg-[#f0f7f3] transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleDelete(item)}
                          title="Delete release"
                          className="p-1.5 rounded-lg text-gray-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {meta.totalPages > 1 && (
        <Pagination
          currentPage={meta.page}
          totalPages={meta.totalPages}
          totalItems={meta.total}
          pageSize={meta.limit}
          onPageChange={(p) => setPage(p)}
          itemLabel="app releases"
          className="rounded-2xl border border-[#dce3df]"
        />
      )}

      <AppLinkFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingItem(null);
        }}
        editingItem={editingItem}
        onSuccess={fetchAppLinks}
      />
    </div>
  );
}

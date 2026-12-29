"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { X, Smartphone, AlertCircle, Link as LinkIcon, Sparkles, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { appLinkService } from "@/services/app-link.service";
import { appToast } from "@/store/useToastStore";
import { AppLink, CreateAppLinkPayload } from "@/types/app-link";

interface AppLinkFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem: AppLink | null;
  onSuccess: () => void;
}

interface AppLinkFormValues {
  versionName: string;
  downloadUrl: string;
  platform: string;
  releaseNotes: string;
  isLatest: boolean;
  isActive: boolean;
}

const URL_REGEX = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;

export default function AppLinkFormModal({
  isOpen,
  onClose,
  editingItem,
  onSuccess,
}: AppLinkFormModalProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AppLinkFormValues>({
    defaultValues: {
      versionName: "",
      downloadUrl: "",
      platform: "ANDROID",
      releaseNotes: "",
      isLatest: false,
      isActive: true,
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      setServerError(null);
    }, 0);
    if (editingItem) {
      reset({
        versionName: editingItem.versionName || "",
        downloadUrl: editingItem.downloadUrl || "",
        platform: editingItem.platform || "ANDROID",
        releaseNotes: editingItem.releaseNotes || "",
        isLatest: Boolean(editingItem.isLatest),
        isActive: editingItem.isActive ?? true,
      });
    } else {
      reset({
        versionName: "",
        downloadUrl: "",
        platform: "ANDROID",
        releaseNotes: "",
        isLatest: true,
        isActive: true,
      });
    }
    return () => clearTimeout(timer);
  }, [editingItem, isOpen, reset]);

  if (!isOpen) return null;

  const onSubmit = async (values: AppLinkFormValues) => {
    try {
      setServerError(null);
      const payload: CreateAppLinkPayload = {
        versionName: values.versionName.trim(),
        downloadUrl: values.downloadUrl.trim(),
        platform: values.platform.trim() || "ANDROID",
        releaseNotes: values.releaseNotes.trim() || undefined,
        isLatest: Boolean(values.isLatest),
        isActive: Boolean(values.isActive),
      };

      if (editingItem) {
        await appLinkService.updateAppLink(editingItem.id, payload);
        appToast.success("App link updated successfully.");
      } else {
        await appLinkService.createAppLink(payload);
        appToast.success("New app link published successfully.");
      }
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to save app link record.";
      setServerError(msg);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-xl max-h-[92vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-[#dce3df]">
        <div className="flex items-center justify-between px-5 py-4 bg-[#0a4b32] text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <Smartphone className="w-5 h-5 text-[#c48b28] shrink-0" />
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold truncate">
                {editingItem ? "Edit App Release Link" : "Add New App Release"}
              </h2>
              <p className="text-[11px] text-white/80 truncate">
                Manage mobile APK download URL, version &amp; release notes
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex-1 overflow-y-auto p-5 space-y-4"
        >
          {serverError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#0f1f17] mb-1">
                Version Name <span className="text-rose-500">*</span>
              </label>
              <Input
                placeholder="e.g. v1.0.0"
                {...register("versionName", {
                  required: "Version name is required",
                })}
                className="h-10 text-xs rounded-xl border-[#dce3df]"
              />
              {errors.versionName && (
                <p className="text-[11px] text-rose-600 mt-1">
                  {errors.versionName.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0f1f17] mb-1">
                Platform
              </label>
              <select
                {...register("platform")}
                className="w-full h-10 px-3 rounded-xl border border-[#dce3df] bg-white text-xs font-semibold text-[#0f1f17] focus:outline-none focus:ring-2 focus:ring-[#0a4b32]"
              >
                <option value="ANDROID">ANDROID</option>
                <option value="IOS">IOS</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0f1f17] mb-1 flex items-center gap-1.5">
              <LinkIcon className="w-3.5 h-3.5 text-[#0a4b32]" />
              <span>Download URL</span> <span className="text-rose-500">*</span>
            </label>
            <Input
              placeholder="https://github.com/.../releases/download/v1.0.0/bdedunova.apk"
              {...register("downloadUrl", {
                required: "Download URL is required",
                pattern: {
                  value: URL_REGEX,
                  message: "Please enter a valid http/https URL",
                },
              })}
              className="h-10 text-xs rounded-xl border-[#dce3df]"
            />
            {errors.downloadUrl && (
              <p className="text-[11px] text-rose-600 mt-1">
                {errors.downloadUrl.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0f1f17] mb-1">
              Release Notes (Optional)
            </label>
            <Textarea
              rows={3}
              placeholder="Initial release with student attendance, diary, and biometric login..."
              {...register("releaseNotes")}
              className="text-xs rounded-xl border-[#dce3df] resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <label className="flex items-center justify-between p-3 rounded-xl bg-[#f7faf8] border border-[#dce3df] cursor-pointer">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#c48b28]" />
                <div>
                  <span className="block text-xs font-bold text-[#0f1f17]">
                    Mark as Latest
                  </span>
                  <span className="block text-[10px] text-[#5a6b62]">
                    Featured on Landing Page
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                {...register("isLatest")}
                className="w-4 h-4 accent-[#0a4b32] rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-[#f7faf8] border border-[#dce3df] cursor-pointer">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <div>
                  <span className="block text-xs font-bold text-[#0f1f17]">
                    Active Status
                  </span>
                  <span className="block text-[10px] text-[#5a6b62]">
                    Visible for public download
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                {...register("isActive")}
                className="w-4 h-4 accent-[#0a4b32] rounded cursor-pointer"
              />
            </label>
          </div>

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-[#dce3df]">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="text-xs h-10 px-4 rounded-xl cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#0a4b32] hover:bg-[#073825] text-white text-xs font-bold h-10 px-5 rounded-xl cursor-pointer"
            >
              {isSubmitting
                ? "Saving..."
                : editingItem
                ? "Update Release"
                : "Create Release"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

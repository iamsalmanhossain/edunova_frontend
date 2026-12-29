"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { X, Smartphone, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppLink } from "@/types/app-link";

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

  const onSubmit = async () => {
    onSuccess();
    onClose();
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

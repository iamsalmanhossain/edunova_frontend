"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Smartphone,
  CheckCircle2,
  Download,
  ShieldCheck,
  Sparkles,
  FileText,
  ExternalLink,
  Clock,
} from "lucide-react";
import Container from "@/components/shared/Container";
import { Badge } from "@/components/ui/badge";
import { appLinkService } from "@/services/app-link.service";
import { AppLink } from "@/types/app-link";

const APP_HIGHLIGHTS = [
  "Instant Class Routine & Attendance Alerts",
  "Offline Lecture Notes & PDF Study Materials",
  "Real-Time Exam Countdowns & Results",
  "Biometric & Secure Encrypted Sessions",
];

export default function AppDownloadSection() {
  const [appLink, setAppLink] = useState<AppLink | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function loadLatest() {
      try {
        setLoading(true);
        const latest = await appLinkService.getLatestAppLink("ANDROID");
        if (mounted) {
          setAppLink(latest);
        }
      } catch {
        if (mounted) {
          setAppLink(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }
    loadLatest();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section
      id="app-download"
      className="scroll-mt-20 py-14 sm:py-20 bg-[#f7faf8] border-y border-[#e2e8e4] relative overflow-hidden"
    >
      <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#0a4b32]/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#c48b28]/10 blur-3xl" />

      <Container size="wide" className="relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0a4b32] via-[#073825] to-[#042417] text-white shadow-2xl border border-[#0d593c] p-6 sm:p-10 lg:p-12"
        >
          <div className="pointer-events-none absolute right-0 top-0 w-80 h-80 bg-[#c48b28]/15 rounded-full blur-3xl -translate-y-1/3 translate-x-1/3" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-emerald-200 backdrop-blur-xs">
                <Smartphone className="w-3.5 h-3.5 text-[#c48b28]" />
                <span>bdEduNova Official Mobile App</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
                Carry Your{" "}
                <span className="text-[#ecdcb9]">Digital Campus</span>{" "}
                in Your Pocket
              </h2>

              <p className="text-xs sm:text-sm md:text-base text-white/80 leading-relaxed max-w-2xl">
                Built natively for students, faculty members, and administrators of Kishoreganj Government Polytechnic Institute (KIGPI). Stay synced with live attendance, class diaries, lecture PDFs, and semester results anytime.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {APP_HIGHLIGHTS.map((feature) => (
                  <div
                    key={feature}
                    className="flex items-center gap-2 text-xs sm:text-sm text-white/90"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#c48b28] shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              {loading ? (
                <div className="rounded-2xl bg-white/10 border border-white/15 p-6 space-y-4 animate-pulse backdrop-blur-md">
                  <div className="flex items-center justify-between">
                    <div className="h-6 w-24 rounded-full bg-white/20" />
                    <div className="h-6 w-20 rounded-full bg-white/20" />
                  </div>
                  <div className="h-5 w-3/4 rounded bg-white/20" />
                  <div className="h-14 w-full rounded-xl bg-white/15" />
                  <div className="h-12 w-full rounded-xl bg-[#c48b28]/40" />
                </div>
              ) : appLink ? (
                <div className="rounded-2xl bg-white/10 border border-white/20 p-5 sm:p-6 backdrop-blur-md shadow-xl space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-[#c48b28] text-white border-none hover:bg-[#c48b28] font-bold text-xs px-2.5 py-0.5">
                        {appLink.versionName}
                      </Badge>
                      <Badge
                        variant="outline"
                        className="border-emerald-300/40 bg-emerald-500/15 text-emerald-100 text-[11px] font-semibold"
                      >
                        {appLink.platform || "ANDROID"}
                      </Badge>
                    </div>

                    {appLink.isLatest && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#ecdcb9]">
                        <Sparkles className="w-3.5 h-3.5" />
                        Latest Release
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-white">
                      bdEduNova Android APK
                    </h3>
                    <p className="text-xs text-white/70 mt-0.5 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      <span>Verified institutional build • Ready to install</span>
                    </p>
                  </div>

                  {appLink.releaseNotes && (
                    <div className="rounded-xl bg-black/20 border border-white/10 p-3.5 space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#ecdcb9]">
                        <FileText className="w-3.5 h-3.5" />
                        <span>Release Notes</span>
                      </div>
                      <p className="text-xs text-white/85 leading-relaxed whitespace-pre-line">
                        {appLink.releaseNotes}
                      </p>
                    </div>
                  )}

                  <a
                    href={appLink.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="w-full h-12 rounded-xl bg-[#c48b28] hover:bg-[#b07b22] text-white font-bold text-sm flex items-center justify-center gap-2.5 shadow-lg shadow-black/25 transition-all active:scale-[0.98]"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download App ({appLink.versionName})</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </a>
                </div>
              ) : (
                <div className="rounded-2xl bg-white/10 border border-white/15 p-6 backdrop-blur-md text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center mx-auto text-[#ecdcb9]">
                    <Clock className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-white">
                    Mobile App Release Updating
                  </h3>
                  <p className="text-xs text-white/75 leading-relaxed">
                    No active APK release is currently published. Please check back shortly or contact the KIGPI administration desk.
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Smartphone, CheckCircle2 } from "lucide-react";
import Container from "@/components/shared/Container";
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
                <div className="rounded-2xl bg-white/10 border border-white/20 p-5 sm:p-6 backdrop-blur-md shadow-xl">
                  <p className="text-sm font-bold text-white">{appLink.versionName}</p>
                </div>
              ) : null}
            </div>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}

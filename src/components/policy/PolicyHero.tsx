"use client";

import React from "react";
import { ShieldCheck, Clock, UserCheck } from "lucide-react";
import Container from "@/components/shared/Container";

export default function PolicyHero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#0a4b32] via-[#073825] to-[#042417] text-white py-12 sm:py-16 lg:py-20">
      <div className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#c48b28]/15 blur-3xl" />
      <div className="pointer-events-none absolute -left-16 -bottom-16 w-64 h-64 rounded-full bg-emerald-400/10 blur-3xl" />

      <Container size="wide" className="relative z-10">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-emerald-200 backdrop-blur-xs">
            <ShieldCheck className="w-4 h-4 text-[#c48b28]" />
            <span>Official Governance &amp; Compliance</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            Institutional Policy &amp; Privacy Guidelines
          </h1>

          <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl">
            Governing digital campus operations, student data privacy, academic compliance, and platform security for{" "}
            <span className="font-semibold text-white">
              Kishoreganj Government Polytechnic Institute (KIGPI)
            </span>{" "}
            on the bdEduNova platform.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-white/75">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 border border-white/10">
              <Clock className="w-3.5 h-3.5 text-[#c48b28]" />
              Effective: Academic Session 2025–2026
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 border border-white/10">
              <UserCheck className="w-3.5 h-3.5 text-emerald-300" />
              Applies to Students, Faculty &amp; Staff
            </span>
          </div>
        </div>
      </Container>
    </section>
  );
}

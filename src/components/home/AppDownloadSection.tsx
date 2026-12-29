"use client";

import React from "react";
import { motion } from "framer-motion";
import { Smartphone } from "lucide-react";
import Container from "@/components/shared/Container";

export default function AppDownloadSection() {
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-emerald-200">
            <Smartphone className="w-3.5 h-3.5 text-[#c48b28]" />
            <span>bdEduNova Official Mobile App</span>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}

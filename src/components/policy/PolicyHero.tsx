"use client";

import React from "react";
import Container from "@/components/shared/Container";

export default function PolicyHero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#0a4b32] via-[#073825] to-[#042417] text-white py-12 sm:py-16 lg:py-20">
      <div className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#c48b28]/15 blur-3xl" />
      <div className="pointer-events-none absolute -left-16 -bottom-16 w-64 h-64 rounded-full bg-emerald-400/10 blur-3xl" />

      <Container size="wide" className="relative z-10">
        <div className="max-w-3xl space-y-4">
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            Institutional Policy &amp; Privacy Guidelines
          </h1>
        </div>
      </Container>
    </section>
  );
}

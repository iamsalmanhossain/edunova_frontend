"use client";

import React, { useState } from "react";
import Container from "@/components/shared/Container";
import PolicyHero from "./PolicyHero";
import PolicyFilterBar from "./PolicyFilterBar";
import PolicySectionCard from "./PolicySectionCard";
import PolicySidebar from "./PolicySidebar";
import PolicyFaqSection from "./PolicyFaqSection";
import { POLICY_SECTIONS } from "./policy-data";

export default function PolicyView() {
  const [activeId, setActiveId] = useState<string>("all");

  const visibleSections =
    activeId === "all"
      ? POLICY_SECTIONS
      : POLICY_SECTIONS.filter((s) => s.id === activeId);

  return (
    <div className="bg-[#f7faf8] min-h-screen pb-16">
      <PolicyHero />
      <Container size="wide" className="mt-8 sm:mt-10 space-y-8">
        <PolicyFilterBar activeId={activeId} onSelect={setActiveId} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          <div className="lg:col-span-8 space-y-6">
            {visibleSections.map((section) => (
              <PolicySectionCard key={section.id} section={section} />
            ))}
            <PolicyFaqSection />
          </div>

          <div className="lg:col-span-4">
            <PolicySidebar />
          </div>
        </div>
      </Container>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import Container from "@/components/shared/Container";
import PolicyHero from "./PolicyHero";
import PolicyFilterBar from "./PolicyFilterBar";

export default function PolicyView() {
  const [activeId, setActiveId] = useState<string>("all");

  return (
    <div className="bg-[#f7faf8] min-h-screen pb-16">
      <PolicyHero />
      <Container size="wide" className="mt-8 sm:mt-10 space-y-8">
        <PolicyFilterBar activeId={activeId} onSelect={setActiveId} />
      </Container>
    </div>
  );
}

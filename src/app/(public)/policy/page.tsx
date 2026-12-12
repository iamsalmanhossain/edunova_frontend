import React from "react";
import type { Metadata } from "next";
import PolicyView from "@/components/policy/PolicyView";

export const metadata: Metadata = {
  title: "Institutional Policy & Privacy",
  description:
    "Official privacy policy, terms of use, academic compliance, and security guidelines for bdEduNova at Kishoreganj Government Polytechnic Institute (KIGPI).",
};

export default function PolicyPage() {
  return <PolicyView />;
}

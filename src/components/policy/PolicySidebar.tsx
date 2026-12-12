"use client";

import React from "react";
import Link from "next/link";
import { FileText, CheckCircle2, Mail, Phone, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TOP_BAR_CONFIG } from "@/config/navigation";
import { COMPLIANCE_HIGHLIGHTS } from "./policy-data";

export default function PolicySidebar() {
  return (
    <div className="space-y-6">
      <Card className="border border-[#dce3df] bg-white rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <FileText className="w-5 h-5 text-[#c48b28]" />
          <h3 className="text-base font-bold text-[#0f1f17]">
            Quick Compliance Summary
          </h3>
        </div>

        <ul className="space-y-3 text-xs sm:text-sm text-[#3c4e45]">
          {COMPLIANCE_HIGHLIGHTS.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="border border-[#0a4b32]/20 bg-gradient-to-br from-[#0a4b32] to-[#073222] text-white rounded-2xl p-5 sm:p-6 shadow-md space-y-4">
        <h3 className="text-base sm:text-lg font-bold">
          Policy &amp; Data Inquiries
        </h3>
        <p className="text-xs text-white/80 leading-relaxed">
          Have questions regarding student data privacy, account recovery, or institutional policies? Reach out to the KIGPI administration desk.
        </p>

        <div className="space-y-2.5 text-xs text-white/90 pt-1">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-[#c48b28] shrink-0" />
            <a href={`mailto:${TOP_BAR_CONFIG.email}`} className="hover:underline">
              {TOP_BAR_CONFIG.email}
            </a>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-[#c48b28] shrink-0" />
            <a href={`tel:${TOP_BAR_CONFIG.phone}`} className="hover:underline">
              {TOP_BAR_CONFIG.phone}
            </a>
          </div>
        </div>

        <div className="pt-2">
          <Button
            asChild
            className="w-full bg-[#c48b28] hover:bg-[#b07b22] text-white font-bold text-xs h-10 rounded-xl"
          >
            <Link href="/contact" className="flex items-center justify-center gap-2">
              <span>Contact Administration</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}

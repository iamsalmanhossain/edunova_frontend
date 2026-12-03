"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sliders } from "lucide-react";

interface CgpaSimulatorCardProps {
  simulated8thGpa: number;
  cumulativeCgpa: number;
  onChangeSimulatedGpa: (val: number) => void;
}

export default function CgpaSimulatorCard({
  simulated8thGpa,
  cumulativeCgpa,
  onChangeSimulatedGpa,
}: CgpaSimulatorCardProps) {
  return (
    <Card className="border-[#e2e8e4] rounded-2xl shadow-xs bg-white">
      <CardHeader className="pb-2 pt-4 px-4 sm:px-5">
        <CardTitle className="text-sm sm:text-base font-bold text-[#0f1f17] flex items-center gap-2">
          <Sliders className="w-4 h-4 text-[#0a4b32]" />
          8th-Semester GPA Simulator
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 sm:px-5 pb-4 sm:pb-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          <div className="flex-1 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#5a6b62]">
                Drag slider to simulate your 8th-semester GPA (0.00 – 4.00)
              </span>
              <span className="font-bold text-[#0a4b32] shrink-0 ml-2">
                CGPA: {cumulativeCgpa.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={4}
              step={0.01}
              value={simulated8thGpa}
              onChange={(e) => onChangeSimulatedGpa(parseFloat(e.target.value))}
              className="w-full accent-[#0a4b32] cursor-pointer"
            />
          </div>
          <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 w-full sm:w-auto">
            <Label htmlFor="sim-8th-gpa" className="text-xs font-semibold text-[#5a6b62]">
              Target GPA:
            </Label>
            <Input
              id="sim-8th-gpa"
              type="number"
              min={0}
              max={4}
              step={0.01}
              value={simulated8thGpa}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                if (!Number.isNaN(val)) {
                  onChangeSimulatedGpa(Math.min(4, Math.max(0, val)));
                }
              }}
              className="w-24 h-9 rounded-xl text-center font-bold text-sm"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

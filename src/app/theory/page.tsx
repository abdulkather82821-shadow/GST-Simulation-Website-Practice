"use client";

import React from "react";
import PortalShell from "@/components/PortalShell";
import StudyTheoryBrowser from "@/components/StudyTheoryBrowser";

export default function TheoryPage() {
  return (
    <PortalShell pageTitle="GST Theory & Statutory Law Study Center">
      <div className="space-y-4">
        <div className="bg-amber-50 border border-amber-300 rounded-lg p-3 text-xs text-amber-950 font-medium">
          <strong>Educational Purpose Notice:</strong> These study notes explain CGST Act, IGST Act, and GST Rules alongside illustrative GST Portal (www.gst.gov.in) workflows for academic learning. Always check current CBIC notifications for live statutory practice.
        </div>
        <StudyTheoryBrowser />
      </div>
    </PortalShell>
  );
}

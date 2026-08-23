"use client";

import Link from "next/link";
import { HelpCircle } from "lucide-react";

export default function HelpWidget() {
  return (
    <div className="paynova-help-widget">
      <div className="paynova-help-callout">
        Need help?
      </div>

      <Link
        href="/support"
        className="paynova-help-button"
        aria-label="Get help"
      >
        <HelpCircle
          size={22}
          strokeWidth={2}
        />
      </Link>
    </div>
  );
}
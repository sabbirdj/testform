"use client";

import ApplicationForm from "@/components/ApplicationForm";
import Link from "next/link";
import { ArrowLeft, Building2 } from "lucide-react";

export default function ApplyPage() {
  return (
    <>
      <header className="header">
        <div className="header-inner">
          <div className="header-logo">
            <Building2 size={28} />
            Rental App
          </div>
          <nav className="header-nav">
            <Link href="/">
              <ArrowLeft size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: "0.25rem" }} />
              Back to Home
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <ApplicationForm />
      </main>
    </>
  );
}
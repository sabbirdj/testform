"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Home, Building2 } from "lucide-react";

export default function HomePage() {
  const [settings, setSettings] = useState<{ site_title: string; site_subtitle: string } | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.settings) {
          setSettings({
            site_title: data.settings.site_title || "Rental Application",
            site_subtitle: data.settings.site_subtitle || "Submit your rental application online",
          });
        }
      })
      .catch(() => {
        setSettings({
          site_title: "Rental Application",
          site_subtitle: "Submit your rental application online",
        });
      });
  }, []);

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <div className="header-logo">
            <Building2 size={28} />
            {settings?.site_title || "Rental Application"}
          </div>
          <nav className="header-nav">
            <Link href="/" className="active">
              <Home size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: "0.25rem" }} />
              Home
            </Link>
            <Link href="/apply">Apply Now</Link>
            <Link href="/admin">Admin</Link>
          </nav>
        </div>
      </header>

      <main>
        <div className="hero">
          <h1>{settings?.site_title || "Rental Application"}</h1>
          <p>{settings?.site_subtitle || "Complete our simple multi-step application form to get started."}</p>
          <Link href="/apply" className="btn btn-primary">
            Start Application
          </Link>
        </div>
      </main>
    </>
  );
}
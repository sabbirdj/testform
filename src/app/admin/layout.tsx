"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Building2, LayoutDashboard, Settings, LogOut } from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (pathname === "/admin/login") {
      setLoading(false);
      return;
    }

    fetch("/api/admin/session")
      .then((r) => {
        if (!r.ok) {
          router.push("/admin/login");
        } else {
          setLoading(false);
        }
      })
      .catch(() => router.push("/admin/login"));
  }, [pathname, router]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  };

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="loading-overlay" style={{ minHeight: "100vh" }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <div className="header-logo">
            <Building2 size={28} />
            Admin Panel
          </div>
          <nav className="header-nav">
            <Link
              href="/admin"
              className={pathname === "/admin" ? "active" : ""}
            >
              <LayoutDashboard size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: "0.25rem" }} />
              Dashboard
            </Link>
            <Link
              href="/admin/settings"
              className={pathname === "/admin/settings" ? "active" : ""}
            >
              <Settings size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: "0.25rem" }} />
              Settings
            </Link>
            <button
              onClick={handleLogout}
              className="btn btn-sm btn-secondary"
            >
              <LogOut size={14} /> Logout
            </button>
          </nav>
        </div>
      </header>

      <main style={{ padding: "1.5rem 0" }}>
        <div className="container-wide">{children}</div>
      </main>
    </>
  );
}
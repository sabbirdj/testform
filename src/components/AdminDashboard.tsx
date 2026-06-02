"use client";

import { useState, useEffect, useCallback } from "react";
import type { Application } from "@/types";
import ApplicationDetail from "./ApplicationDetail";
import {
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Search,
  Trash2,
  Eye,
  Download,
} from "lucide-react";

export default function AdminDashboard() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  const fetchApps = useCallback(async () => {
    try {
      const res = await fetch("/api/applications");
      const data = await res.json();
      const apps = data.applications || [];
      setApplications(apps as Application[]);
      setStats({
        total: apps.length,
        pending: apps.filter((a: Application) => a.status === "pending").length,
        approved: apps.filter((a: Application) => a.status === "approved").length,
        rejected: apps.filter((a: Application) => a.status === "rejected").length,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApps();
  }, [fetchApps]);

  const updateStatus = useCallback(
    async (id: string, status: string) => {
      await fetch(`/api/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      fetchApps();
      setSelectedApp(null);
    },
    [fetchApps]
  );

  const deleteApp = useCallback(
    async (id: string) => {
      if (!confirm("Are you sure you want to delete this application?")) return;
      await fetch(`/api/applications/${id}`, { method: "DELETE" });
      fetchApps();
      setSelectedApp(null);
    },
    [fetchApps]
  );

  const filtered = applications.filter((app) => {
    const matchFilter = filter === "all" || app.status === filter;
    const matchSearch =
      !search ||
      `${app.first_name} ${app.last_name} ${app.email}`
        .toLowerCase()
        .includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  if (loading) {
    return (
      <div className="loading-overlay" style={{ padding: "4rem" }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div>
      <div className="admin-stats">
        <div className="stat-card">
          <div className="stat-icon total">
            <FileText size={20} />
          </div>
          <div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Total</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon pending">
            <Clock size={20} />
          </div>
          <div>
            <div className="stat-value">{stats.pending}</div>
            <div className="stat-label">Pending</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon approved">
            <CheckCircle size={20} />
          </div>
          <div>
            <div className="stat-value">{stats.approved}</div>
            <div className="stat-label">Approved</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon rejected">
            <XCircle size={20} />
          </div>
          <div>
            <div className="stat-value">{stats.rejected}</div>
            <div className="stat-label">Rejected</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 style={{ fontSize: "1rem", fontWeight: 700 }}>Applications</h2>
          <a
            href="/api/admin/export"
            className="btn btn-sm btn-secondary"
            download
          >
            <Download size={14} /> Export CSV
          </a>
        </div>

        <div style={{ padding: "1rem 1.5rem", borderBottom: "1px solid var(--gray-200)" }}>
          <div className="filter-bar">
            <div className="search-input">
              <Search size={16} />
              <input
                className="form-input"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: "2.25rem" }}
              />
            </div>
            <select
              className="form-select"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <FileText size={48} />
            <p>No applications found</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((app) => (
                  <tr key={app.id}>
                    <td style={{ fontWeight: 500 }}>
                      {app.first_name} {app.last_name}
                    </td>
                    <td style={{ color: "var(--gray-500)" }}>{app.email}</td>
                    <td style={{ color: "var(--gray-500)" }}>
                      {app.payment_method || "—"}
                    </td>
                    <td>
                      <span className={`status-badge ${app.status}`}>
                        {app.status}
                      </span>
                    </td>
                    <td style={{ color: "var(--gray-500)", fontSize: "0.8125rem" }}>
                      {new Date(app.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.375rem" }}>
                        <button
                          className="btn btn-ghost btn-icon btn-sm"
                          onClick={() => setSelectedApp(app)}
                          title="View details"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          className="btn btn-ghost btn-icon btn-sm"
                          onClick={() => deleteApp(app.id)}
                          title="Delete"
                          style={{ color: "var(--danger)" }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedApp && (
        <ApplicationDetail
          application={selectedApp}
          onClose={() => setSelectedApp(null)}
          onStatusChange={(status) => updateStatus(selectedApp.id, status)}
          onDelete={() => deleteApp(selectedApp.id)}
        />
      )}
    </div>
  );
}
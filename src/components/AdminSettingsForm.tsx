"use client";

import { useState, useEffect, useCallback } from "react";
import type { AppSettings, PaymentMethod } from "@/types";
import PhotoUpload from "./PhotoUpload";
import { Save, Plus, Trash2, Settings, CreditCard, FileText } from "lucide-react";

export default function AdminSettingsForm() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [tab, setTab] = useState<"form" | "payment">("form");

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.settings) {
          const s = data.settings;
          setSettings({
            site_title: s.site_title || "",
            site_subtitle: s.site_subtitle || "",
            success_message: s.success_message || "",
            show_deposit: s.show_deposit === "true",
            show_felony: s.show_felony === "true",
            show_previous_address: s.show_previous_address === "true",
            require_payment_proof: s.require_payment_proof !== "false",
            payment_methods: JSON.parse(s.payment_methods || "[]"),
          });
        }
      })
      .catch(() => {});
  }, []);

  const save = useCallback(async () => {
    if (!settings) return;
    setSaving(true);
    try {
      await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site_title: settings.site_title,
          site_subtitle: settings.site_subtitle,
          success_message: settings.success_message,
          show_deposit: String(settings.show_deposit),
          show_felony: String(settings.show_felony),
          show_previous_address: String(settings.show_previous_address),
          require_payment_proof: String(settings.require_payment_proof),
          payment_methods: JSON.stringify(settings.payment_methods),
        }),
      });
      showToast("Settings saved successfully!");
    } catch {
      showToast("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  }, [settings, showToast]);

  const addPaymentMethod = useCallback(() => {
    if (!settings) return;
    const newMethod: PaymentMethod = {
      id: `method_${Date.now()}`,
      name: "",
      label: "",
      qr_url: "",
      instructions: "",
      enabled: true,
    };
    setSettings({ ...settings, payment_methods: [...settings.payment_methods, newMethod] });
  }, [settings]);

  const updatePaymentMethod = useCallback(
    (index: number, field: keyof PaymentMethod, value: string | boolean) => {
      if (!settings) return;
      const methods = [...settings.payment_methods];
      methods[index] = { ...methods[index], [field]: value };
      setSettings({ ...settings, payment_methods: methods });
    },
    [settings]
  );

  const removePaymentMethod = useCallback(
    (index: number) => {
      if (!settings) return;
      const methods = settings.payment_methods.filter((_, i) => i !== index);
      setSettings({ ...settings, payment_methods: methods });
    },
    [settings]
  );

  if (!settings) {
    return (
      <div className="loading-overlay" style={{ padding: "4rem" }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div>
      <div className="admin-tabs">
        <button
          className={`admin-tab ${tab === "form" ? "active" : ""}`}
          onClick={() => setTab("form")}
        >
          <FileText size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: "0.25rem" }} />
          Form Settings
        </button>
        <button
          className={`admin-tab ${tab === "payment" ? "active" : ""}`}
          onClick={() => setTab("payment")}
        >
          <CreditCard size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: "0.25rem" }} />
          Payment Methods
        </button>
      </div>

      {tab === "form" && (
        <div className="card">
          <div className="card-header">
            <h2 style={{ fontSize: "1rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Settings size={18} /> Form Configuration
            </h2>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label className="form-label">Site Title</label>
              <input
                className="form-input"
                value={settings.site_title}
                onChange={(e) => setSettings({ ...settings, site_title: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Site Subtitle</label>
              <input
                className="form-input"
                value={settings.site_subtitle}
                onChange={(e) => setSettings({ ...settings, site_subtitle: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Success Message</label>
              <textarea
                className="form-textarea"
                value={settings.success_message}
                onChange={(e) => setSettings({ ...settings, success_message: e.target.value })}
                rows={3}
              />
            </div>

            <div
              style={{
                borderTop: "1px solid var(--gray-200)",
                paddingTop: "1rem",
                marginTop: "1rem",
              }}
            >
              <h3 style={{ fontSize: "0.9375rem", fontWeight: 700, marginBottom: "1rem" }}>
                Toggle Sections
              </h3>

              <div className="toggle-group">
                <div>
                  <div className="toggle-label">Show Deposit Section</div>
                  <div className="toggle-desc">
                    Display the security deposit fields in the application form
                  </div>
                </div>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={settings.show_deposit}
                    onChange={(e) =>
                      setSettings({ ...settings, show_deposit: e.target.checked })
                    }
                  />
                  <span className="toggle-slider" />
                </label>
              </div>

              <div className="toggle-group">
                <div>
                  <div className="toggle-label">Show Felony History</div>
                  <div className="toggle-desc">
                    Display the felony conviction question in the form
                  </div>
                </div>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={settings.show_felony}
                    onChange={(e) =>
                      setSettings({ ...settings, show_felony: e.target.checked })
                    }
                  />
                  <span className="toggle-slider" />
                </label>
              </div>

              <div className="toggle-group">
                <div>
                  <div className="toggle-label">Show Previous Address</div>
                  <div className="toggle-desc">
                    Display the previous address section in the form
                  </div>
                </div>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={settings.show_previous_address}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        show_previous_address: e.target.checked,
                      })
                    }
                  />
                  <span className="toggle-slider" />
                </label>
              </div>

              <div className="toggle-group">
                <div>
                  <div className="toggle-label">Require Payment Proof</div>
                  <div className="toggle-desc">
                    Make payment screenshot upload mandatory
                  </div>
                </div>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={settings.require_payment_proof}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        require_payment_proof: e.target.checked,
                      })
                    }
                  />
                  <span className="toggle-slider" />
                </label>
              </div>
            </div>
          </div>
          <div className="card-footer">
            <button className="btn btn-primary" onClick={save} disabled={saving}>
              <Save size={16} /> {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </div>
      )}

      {tab === "payment" && (
        <div className="card">
          <div className="card-header">
            <h2 style={{ fontSize: "1rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <CreditCard size={18} /> Payment Methods
            </h2>
            <button className="btn btn-sm btn-primary" onClick={addPaymentMethod}>
              <Plus size={14} /> Add Method
            </button>
          </div>
          <div className="card-body">
            {settings.payment_methods.map((method, idx) => (
              <div key={method.id} className="payment-method-item" style={{ display: "block", padding: "1.25rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <label className="toggle-switch" style={{ flexShrink: 0 }}>
                      <input
                        type="checkbox"
                        checked={method.enabled}
                        onChange={(e) =>
                          updatePaymentMethod(idx, "enabled", e.target.checked)
                        }
                      />
                      <span className="toggle-slider" />
                    </label>
                    <span style={{ fontWeight: 600 }}>
                      {method.name || "New Method"}
                    </span>
                  </div>
                  <button
                    className="btn btn-ghost btn-icon btn-sm"
                    onClick={() => removePaymentMethod(idx)}
                    style={{ color: "var(--danger)" }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Name</label>
                    <input
                      className="form-input"
                      value={method.name}
                      onChange={(e) =>
                        updatePaymentMethod(idx, "name", e.target.value)
                      }
                      placeholder="e.g., Zelle"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Label</label>
                    <input
                      className="form-input"
                      value={method.label}
                      onChange={(e) =>
                        updatePaymentMethod(idx, "label", e.target.value)
                      }
                      placeholder="e.g., Pay via Zelle"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Instructions</label>
                  <input
                    className="form-input"
                    value={method.instructions}
                    onChange={(e) =>
                      updatePaymentMethod(idx, "instructions", e.target.value)
                    }
                    placeholder="e.g., Send payment to email@example.com"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">QR Code Image</label>
                  <PhotoUpload
                    value={method.qr_url}
                    onChange={(url) => updatePaymentMethod(idx, "qr_url", url)}
                  />
                </div>
              </div>
            ))}

            {settings.payment_methods.length === 0 && (
              <div className="empty-state">
                <CreditCard size={48} />
                <p>No payment methods configured</p>
              </div>
            )}
          </div>
          <div className="card-footer">
            <button className="btn btn-primary" onClick={save} disabled={saving}>
              <Save size={16} /> {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className={`toast ${toast.includes("success") ? "success" : "error"}`}>
          {toast}
        </div>
      )}
    </div>
  );
}
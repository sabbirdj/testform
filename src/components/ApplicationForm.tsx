"use client";

import { useState, useEffect, useCallback } from "react";
import StepIndicator from "./StepIndicator";
import PhotoUpload from "./PhotoUpload";
import PaymentSection from "./PaymentSection";
import type { AppSettings, PaymentMethod } from "@/types";
import {
  ArrowLeft,
  ArrowRight,
  Send,
  CheckCircle,
  Loader2,
} from "lucide-react";

const STEPS = [
  { id: 1, label: "Personal" },
  { id: 2, label: "Residential" },
  { id: 3, label: "Employment" },
  { id: 4, label: "Financial" },
  { id: 5, label: "Payment" },
];

interface FormErrors {
  [key: string]: string;
}

export default function ApplicationForm() {
  const [step, setStep] = useState(1);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [toast, setToast] = useState<string | null>(null);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    date_of_birth: "",
    ssn: "",
    photo_url: "",
    current_address: "",
    current_city: "",
    current_state: "",
    current_zip: "",
    current_duration: "",
    current_landlord: "",
    current_landlord_phone: "",
    current_rent: "",
    previous_address: "",
    previous_city: "",
    previous_state: "",
    previous_zip: "",
    previous_duration: "",
    previous_landlord: "",
    previous_landlord_phone: "",
    employer: "",
    employer_address: "",
    employer_phone: "",
    position: "",
    start_date: "",
    supervisor: "",
    monthly_income: "",
    bank_name: "",
    account_type: "",
    has_felony: "no",
    felony_explanation: "",
    deposit_paid: "no",
    deposit_amount: "",
    payment_method: "",
    payment_screenshot_url: "",
  });

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.settings) {
          const s = data.settings;
          setSettings({
            site_title: s.site_title || "Rental Application",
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

  const update = useCallback(
    (field: string, value: string) => {
      setForm((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    },
    []
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const validateStep = useCallback((): boolean => {
    const errs: FormErrors = {};

    if (step === 1) {
      if (!form.first_name.trim()) errs.first_name = "First name is required";
      if (!form.last_name.trim()) errs.last_name = "Last name is required";
      if (!form.email.trim()) errs.email = "Email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
        errs.email = "Invalid email format";
      if (!form.phone.trim()) errs.phone = "Phone is required";
      else if (!/^[+]?[\d\s()-]{7,}$/.test(form.phone))
        errs.phone = "Invalid phone format";
    }

    if (step === 2) {
      if (!form.current_address.trim()) errs.current_address = "Address is required";
      if (!form.current_city.trim()) errs.current_city = "City is required";
      if (!form.current_state.trim()) errs.current_state = "State is required";
      if (!form.current_zip.trim()) errs.current_zip = "ZIP is required";
    }

    if (step === 3) {
      if (!form.employer.trim()) errs.employer = "Employer is required";
      if (!form.monthly_income.trim())
        errs.monthly_income = "Monthly income is required";
    }

    if (step === 5) {
      if (!form.payment_method) errs.payment_method = "Select a payment method";
      if (settings?.require_payment_proof && !form.payment_screenshot_url)
        errs.payment_screenshot_url = "Payment screenshot is required";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [step, form, settings]);

  const next = useCallback(() => {
    if (validateStep()) setStep((s) => Math.min(s + 1, STEPS.length));
  }, [validateStep]);

  const prev = useCallback(() => {
    setStep((s) => Math.max(s - 1, 1));
  }, []);

  const submit = useCallback(async () => {
    if (!validateStep()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setSubmitted(true);
      } else {
        showToast("Failed to submit application. Please try again.");
      }
    } catch {
      showToast("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }, [form, validateStep, showToast]);

  if (!settings) {
    return (
      <div className="loading-overlay" style={{ padding: "4rem" }}>
        <div className="spinner" />
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="success-container">
        <div className="success-icon">
          <CheckCircle size={64} />
        </div>
        <h1 className="success-title">Application Submitted!</h1>
        <p className="success-message">{settings.success_message}</p>
      </div>
    );
  }

  const enabledSteps = STEPS.filter((s) => {
    if (s.id === 5) return true;
    return true;
  });

  return (
    <div style={{ padding: "2rem 0" }}>
      <div className="container">
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--gray-900)" }}>
            {settings.site_title}
          </h1>
          <p style={{ color: "var(--gray-500)", marginTop: "0.25rem" }}>
            {settings.site_subtitle}
          </p>
        </div>

        <StepIndicator steps={enabledSteps} currentStep={step} />

        <div className="card">
          <div className="card-body">
            {step === 1 && (
              <div>
                <h3
                  style={{
                    fontSize: "1.125rem",
                    fontWeight: 700,
                    marginBottom: "1.25rem",
                    color: "var(--gray-800)",
                  }}
                >
                  Personal Information
                </h3>

                <div style={{ marginBottom: "1.5rem" }}>
                  <label className="form-label">Photo</label>
                  <PhotoUpload
                    value={form.photo_url}
                    onChange={(url) => update("photo_url", url)}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      First Name <span className="required">*</span>
                    </label>
                    <input
                      className={`form-input ${errors.first_name ? "error" : ""}`}
                      value={form.first_name}
                      onChange={(e) => update("first_name", e.target.value)}
                    />
                    {errors.first_name && (
                      <p className="form-error">{errors.first_name}</p>
                    )}
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      Last Name <span className="required">*</span>
                    </label>
                    <input
                      className={`form-input ${errors.last_name ? "error" : ""}`}
                      value={form.last_name}
                      onChange={(e) => update("last_name", e.target.value)}
                    />
                    {errors.last_name && (
                      <p className="form-error">{errors.last_name}</p>
                    )}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      Email <span className="required">*</span>
                    </label>
                    <input
                      type="email"
                      className={`form-input ${errors.email ? "error" : ""}`}
                      value={form.email}
                      onChange={(e) => update("email", e.target.value)}
                    />
                    {errors.email && (
                      <p className="form-error">{errors.email}</p>
                    )}
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      Phone <span className="required">*</span>
                    </label>
                    <input
                      type="tel"
                      className={`form-input ${errors.phone ? "error" : ""}`}
                      value={form.phone}
                      onChange={(e) => update("phone", e.target.value)}
                      placeholder="(555) 123-4567"
                    />
                    {errors.phone && (
                      <p className="form-error">{errors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Date of Birth</label>
                    <input
                      type="date"
                      className="form-input"
                      value={form.date_of_birth}
                      onChange={(e) => update("date_of_birth", e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">SSN (last 4 digits)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={form.ssn}
                      onChange={(e) => update("ssn", e.target.value)}
                      maxLength={4}
                      placeholder="XXXX"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h3
                  style={{
                    fontSize: "1.125rem",
                    fontWeight: 700,
                    marginBottom: "1.25rem",
                    color: "var(--gray-800)",
                  }}
                >
                  Residential History
                </h3>

                <h4
                  style={{
                    fontSize: "0.9375rem",
                    fontWeight: 600,
                    color: "var(--primary)",
                    marginBottom: "1rem",
                  }}
                >
                  Current Address
                </h4>

                <div className="form-group">
                  <label className="form-label">
                    Street Address <span className="required">*</span>
                  </label>
                  <input
                    className={`form-input ${errors.current_address ? "error" : ""}`}
                    value={form.current_address}
                    onChange={(e) => update("current_address", e.target.value)}
                  />
                  {errors.current_address && (
                    <p className="form-error">{errors.current_address}</p>
                  )}
                </div>

                <div className="form-row-3">
                  <div className="form-group">
                    <label className="form-label">
                      City <span className="required">*</span>
                    </label>
                    <input
                      className={`form-input ${errors.current_city ? "error" : ""}`}
                      value={form.current_city}
                      onChange={(e) => update("current_city", e.target.value)}
                    />
                    {errors.current_city && (
                      <p className="form-error">{errors.current_city}</p>
                    )}
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      State <span className="required">*</span>
                    </label>
                    <input
                      className={`form-input ${errors.current_state ? "error" : ""}`}
                      value={form.current_state}
                      onChange={(e) => update("current_state", e.target.value)}
                      maxLength={2}
                      placeholder="NY"
                    />
                    {errors.current_state && (
                      <p className="form-error">{errors.current_state}</p>
                    )}
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      ZIP <span className="required">*</span>
                    </label>
                    <input
                      className={`form-input ${errors.current_zip ? "error" : ""}`}
                      value={form.current_zip}
                      onChange={(e) => update("current_zip", e.target.value)}
                      maxLength={10}
                    />
                    {errors.current_zip && (
                      <p className="form-error">{errors.current_zip}</p>
                    )}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Duration at Address</label>
                    <input
                      className="form-input"
                      value={form.current_duration}
                      onChange={(e) => update("current_duration", e.target.value)}
                      placeholder="e.g., 2 years"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Current Rent</label>
                    <input
                      className="form-input"
                      value={form.current_rent}
                      onChange={(e) => update("current_rent", e.target.value)}
                      placeholder="$0.00"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Landlord Name</label>
                    <input
                      className="form-input"
                      value={form.current_landlord}
                      onChange={(e) => update("current_landlord", e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Landlord Phone</label>
                    <input
                      type="tel"
                      className="form-input"
                      value={form.current_landlord_phone}
                      onChange={(e) =>
                        update("current_landlord_phone", e.target.value)
                      }
                    />
                  </div>
                </div>

                {settings.show_previous_address && (
                  <>
                    <h4
                      style={{
                        fontSize: "0.9375rem",
                        fontWeight: 600,
                        color: "var(--primary)",
                        marginBottom: "1rem",
                        marginTop: "2rem",
                      }}
                    >
                      Previous Address
                    </h4>

                    <div className="form-group">
                      <label className="form-label">Street Address</label>
                      <input
                        className="form-input"
                        value={form.previous_address}
                        onChange={(e) =>
                          update("previous_address", e.target.value)
                        }
                      />
                    </div>

                    <div className="form-row-3">
                      <div className="form-group">
                        <label className="form-label">City</label>
                        <input
                          className="form-input"
                          value={form.previous_city}
                          onChange={(e) =>
                            update("previous_city", e.target.value)
                          }
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">State</label>
                        <input
                          className="form-input"
                          value={form.previous_state}
                          onChange={(e) =>
                            update("previous_state", e.target.value)
                          }
                          maxLength={2}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">ZIP</label>
                        <input
                          className="form-input"
                          value={form.previous_zip}
                          onChange={(e) =>
                            update("previous_zip", e.target.value)
                          }
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Duration</label>
                        <input
                          className="form-input"
                          value={form.previous_duration}
                          onChange={(e) =>
                            update("previous_duration", e.target.value)
                          }
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Landlord Name</label>
                        <input
                          className="form-input"
                          value={form.previous_landlord}
                          onChange={(e) =>
                            update("previous_landlord", e.target.value)
                          }
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Landlord Phone</label>
                      <input
                        type="tel"
                        className="form-input"
                        value={form.previous_landlord_phone}
                        onChange={(e) =>
                          update("previous_landlord_phone", e.target.value)
                        }
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {step === 3 && (
              <div>
                <h3
                  style={{
                    fontSize: "1.125rem",
                    fontWeight: 700,
                    marginBottom: "1.25rem",
                    color: "var(--gray-800)",
                  }}
                >
                  Employment Information
                </h3>

                <div className="form-group">
                  <label className="form-label">
                    Employer <span className="required">*</span>
                  </label>
                  <input
                    className={`form-input ${errors.employer ? "error" : ""}`}
                    value={form.employer}
                    onChange={(e) => update("employer", e.target.value)}
                  />
                  {errors.employer && (
                    <p className="form-error">{errors.employer}</p>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Employer Address</label>
                  <input
                    className="form-input"
                    value={form.employer_address}
                    onChange={(e) => update("employer_address", e.target.value)}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Employer Phone</label>
                    <input
                      type="tel"
                      className="form-input"
                      value={form.employer_phone}
                      onChange={(e) => update("employer_phone", e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Position / Title</label>
                    <input
                      className="form-input"
                      value={form.position}
                      onChange={(e) => update("position", e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Start Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={form.start_date}
                      onChange={(e) => update("start_date", e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Supervisor</label>
                    <input
                      className="form-input"
                      value={form.supervisor}
                      onChange={(e) => update("supervisor", e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Monthly Income <span className="required">*</span>
                  </label>
                  <input
                    className={`form-input ${errors.monthly_income ? "error" : ""}`}
                    value={form.monthly_income}
                    onChange={(e) => update("monthly_income", e.target.value)}
                    placeholder="$0.00"
                  />
                  {errors.monthly_income && (
                    <p className="form-error">{errors.monthly_income}</p>
                  )}
                </div>

                {settings.show_felony && (
                  <>
                    <div
                      style={{
                        borderTop: "1px solid var(--gray-200)",
                        paddingTop: "1.5rem",
                        marginTop: "1.5rem",
                      }}
                    >
                      <h4
                        style={{
                          fontSize: "0.9375rem",
                          fontWeight: 600,
                          color: "var(--primary)",
                          marginBottom: "1rem",
                        }}
                      >
                        Background
                      </h4>

                      <div className="form-group">
                        <label className="form-label">
                          Have you ever been convicted of a felony?
                        </label>
                        <div style={{ display: "flex", gap: "1.5rem", marginTop: "0.5rem" }}>
                          <label className="form-checkbox">
                            <input
                              type="radio"
                              name="has_felony"
                              value="yes"
                              checked={form.has_felony === "yes"}
                              onChange={() => update("has_felony", "yes")}
                            />
                            Yes
                          </label>
                          <label className="form-checkbox">
                            <input
                              type="radio"
                              name="has_felony"
                              value="no"
                              checked={form.has_felony === "no"}
                              onChange={() => update("has_felony", "no")}
                            />
                            No
                          </label>
                        </div>
                      </div>

                      {form.has_felony === "yes" && (
                        <div className="form-group">
                          <label className="form-label">
                            Please explain
                          </label>
                          <textarea
                            className="form-textarea"
                            value={form.felony_explanation}
                            onChange={(e) =>
                              update("felony_explanation", e.target.value)
                            }
                            rows={3}
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {step === 4 && (
              <div>
                <h3
                  style={{
                    fontSize: "1.125rem",
                    fontWeight: 700,
                    marginBottom: "1.25rem",
                    color: "var(--gray-800)",
                  }}
                >
                  Financial Information
                </h3>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Bank Name</label>
                    <input
                      className="form-input"
                      value={form.bank_name}
                      onChange={(e) => update("bank_name", e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Account Type</label>
                    <select
                      className="form-select"
                      value={form.account_type}
                      onChange={(e) => update("account_type", e.target.value)}
                    >
                      <option value="">Select...</option>
                      <option value="checking">Checking</option>
                      <option value="savings">Savings</option>
                    </select>
                  </div>
                </div>

                {settings.show_deposit && (
                  <div
                    style={{
                      borderTop: "1px solid var(--gray-200)",
                      paddingTop: "1.5rem",
                      marginTop: "0.5rem",
                    }}
                  >
                    <h4
                      style={{
                        fontSize: "0.9375rem",
                        fontWeight: 600,
                        color: "var(--primary)",
                        marginBottom: "1rem",
                      }}
                    >
                      Security Deposit
                    </h4>

                    <div className="form-group">
                      <label className="form-label">
                        Have you paid the security deposit?
                      </label>
                      <div style={{ display: "flex", gap: "1.5rem", marginTop: "0.5rem" }}>
                        <label className="form-checkbox">
                          <input
                            type="radio"
                            name="deposit_paid"
                            value="yes"
                            checked={form.deposit_paid === "yes"}
                            onChange={() => update("deposit_paid", "yes")}
                          />
                          Yes
                        </label>
                        <label className="form-checkbox">
                          <input
                            type="radio"
                            name="deposit_paid"
                            value="no"
                            checked={form.deposit_paid === "no"}
                            onChange={() => update("deposit_paid", "no")}
                          />
                          No
                        </label>
                      </div>
                    </div>

                    {form.deposit_paid === "yes" && (
                      <div className="form-group">
                        <label className="form-label">Deposit Amount</label>
                        <input
                          className="form-input"
                          value={form.deposit_amount}
                          onChange={(e) =>
                            update("deposit_amount", e.target.value)
                          }
                          placeholder="$0.00"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {step === 5 && (
              <div>
                <h3
                  style={{
                    fontSize: "1.125rem",
                    fontWeight: 700,
                    marginBottom: "1.25rem",
                    color: "var(--gray-800)",
                  }}
                >
                  Payment
                </h3>

                <PaymentSection
                  methods={settings.payment_methods}
                  selectedMethod={form.payment_method}
                  onMethodChange={(id) => update("payment_method", id)}
                  screenshotUrl={form.payment_screenshot_url}
                  onScreenshotChange={(url) =>
                    update("payment_screenshot_url", url)
                  }
                  requireProof={settings.require_payment_proof}
                />

                {errors.payment_method && (
                  <p className="form-error">{errors.payment_method}</p>
                )}
                {errors.payment_screenshot_url && (
                  <p className="form-error" style={{ marginTop: "0.5rem" }}>
                    {errors.payment_screenshot_url}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="card-footer">
            {step > 1 && (
              <button className="btn btn-secondary" onClick={prev} type="button">
                <ArrowLeft size={16} /> Previous
              </button>
            )}
            <div style={{ flex: 1 }} />
            {step < STEPS.length ? (
              <button className="btn btn-primary" onClick={next} type="button">
                Next <ArrowRight size={16} />
              </button>
            ) : (
              <button
                className="btn btn-success"
                onClick={submit}
                disabled={submitting}
                type="button"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="spinner" style={{ borderWidth: "2px", width: "16px", height: "16px" }} /> Submitting...
                  </>
                ) : (
                  <>
                    <Send size={16} /> Submit Application
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {toast && <div className="toast error">{toast}</div>}
    </div>
  );
}
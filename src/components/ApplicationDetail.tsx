"use client";

import type { Application } from "@/types";
import { X, CheckCircle, XCircle, Eye, Clock, Trash2 } from "lucide-react";

interface ApplicationDetailProps {
  application: Application;
  onClose: () => void;
  onStatusChange: (status: string) => void;
  onDelete: () => void;
}

export default function ApplicationDetail({
  application: app,
  onClose,
  onStatusChange,
  onDelete,
}: ApplicationDetailProps) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            {app.first_name} {app.last_name}
          </h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="section">
            <div className="section-title">Personal Information</div>
            {app.photo_url && (
              <div className="field">
                <span className="field-label">Photo</span>
                <span className="field-value">
                  <img src={app.photo_url} alt="Applicant" />
                </span>
              </div>
            )}
            <div className="field">
              <span className="field-label">Full Name</span>
              <span className="field-value">
                {app.first_name} {app.last_name}
              </span>
            </div>
            <div className="field">
              <span className="field-label">Email</span>
              <span className="field-value">{app.email}</span>
            </div>
            <div className="field">
              <span className="field-label">Phone</span>
              <span className="field-value">{app.phone}</span>
            </div>
            {app.date_of_birth && (
              <div className="field">
                <span className="field-label">Date of Birth</span>
                <span className="field-value">{app.date_of_birth}</span>
              </div>
            )}
            {app.ssn && (
              <div className="field">
                <span className="field-label">SSN (last 4)</span>
                <span className="field-value">***-**-{app.ssn}</span>
              </div>
            )}
          </div>

          <div className="section">
            <div className="section-title">Residential History</div>
            <div className="field">
              <span className="field-label">Current Address</span>
              <span className="field-value">
                {app.current_address}, {app.current_city}, {app.current_state}{" "}
                {app.current_zip}
              </span>
            </div>
            {app.current_duration && (
              <div className="field">
                <span className="field-label">Duration</span>
                <span className="field-value">{app.current_duration}</span>
              </div>
            )}
            {app.current_landlord && (
              <div className="field">
                <span className="field-label">Landlord</span>
                <span className="field-value">
                  {app.current_landlord}
                  {app.current_landlord_phone &&
                    ` (${app.current_landlord_phone})`}
                </span>
              </div>
            )}
            {app.current_rent && (
              <div className="field">
                <span className="field-label">Current Rent</span>
                <span className="field-value">{app.current_rent}</span>
              </div>
            )}
            {app.previous_address && (
              <>
                <div
                  style={{
                    borderTop: "1px solid var(--gray-100)",
                    margin: "0.75rem 0",
                  }}
                />
                <div className="field">
                  <span className="field-label">Previous Address</span>
                  <span className="field-value">
                    {app.previous_address}, {app.previous_city},{" "}
                    {app.previous_state} {app.previous_zip}
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="section">
            <div className="section-title">Employment</div>
            <div className="field">
              <span className="field-label">Employer</span>
              <span className="field-value">{app.employer}</span>
            </div>
            {app.position && (
              <div className="field">
                <span className="field-label">Position</span>
                <span className="field-value">{app.position}</span>
              </div>
            )}
            {app.monthly_income && (
              <div className="field">
                <span className="field-label">Monthly Income</span>
                <span className="field-value">{app.monthly_income}</span>
              </div>
            )}
            {app.supervisor && (
              <div className="field">
                <span className="field-label">Supervisor</span>
                <span className="field-value">{app.supervisor}</span>
              </div>
            )}
          </div>

          {(app.bank_name || app.account_type) && (
            <div className="section">
              <div className="section-title">Financial</div>
              {app.bank_name && (
                <div className="field">
                  <span className="field-label">Bank</span>
                  <span className="field-value">{app.bank_name}</span>
                </div>
              )}
              {app.account_type && (
                <div className="field">
                  <span className="field-label">Account Type</span>
                  <span className="field-value">{app.account_type}</span>
                </div>
              )}
            </div>
          )}

          {app.has_felony === "yes" && (
            <div className="section">
              <div className="section-title">Background</div>
              <div className="field">
                <span className="field-label">Felony Conviction</span>
                <span className="field-value">Yes</span>
              </div>
              {app.felony_explanation && (
                <div className="field">
                  <span className="field-label">Explanation</span>
                  <span className="field-value">{app.felony_explanation}</span>
                </div>
              )}
            </div>
          )}

          {app.deposit_paid === "yes" && (
            <div className="section">
              <div className="section-title">Deposit</div>
              <div className="field">
                <span className="field-label">Paid</span>
                <span className="field-value">Yes</span>
              </div>
              {app.deposit_amount && (
                <div className="field">
                  <span className="field-label">Amount</span>
                  <span className="field-value">{app.deposit_amount}</span>
                </div>
              )}
            </div>
          )}

          <div className="section">
            <div className="section-title">Payment</div>
            <div className="field">
              <span className="field-label">Method</span>
              <span className="field-value">{app.payment_method || "N/A"}</span>
            </div>
            {app.payment_screenshot_url && (
              <div className="field">
                <span className="field-label">Screenshot</span>
                <span className="field-value">
                  <img src={app.payment_screenshot_url} alt="Payment proof" />
                </span>
              </div>
            )}
          </div>

          <div className="section">
            <div className="section-title">Application Info</div>
            <div className="field">
              <span className="field-label">Status</span>
              <span className="field-value">
                <span className={`status-badge ${app.status}`}>{app.status}</span>
              </span>
            </div>
            <div className="field">
              <span className="field-label">Submitted</span>
              <span className="field-value">
                {new Date(app.created_at).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button
            className="btn btn-danger btn-sm"
            onClick={onDelete}
          >
            <Trash2 size={14} /> Delete
          </button>
          <div style={{ flex: 1 }} />
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => onStatusChange("reviewed")}
            disabled={app.status === "reviewed"}
          >
            <Eye size={14} /> Mark Reviewed
          </button>
          <button
            className="btn btn-sm btn-success"
            onClick={() => onStatusChange("approved")}
            disabled={app.status === "approved"}
          >
            <CheckCircle size={14} /> Approve
          </button>
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => onStatusChange("rejected")}
            disabled={app.status === "rejected"}
            style={{ color: "var(--danger)" }}
          >
            <XCircle size={14} /> Reject
          </button>
        </div>
      </div>
    </div>
  );
}
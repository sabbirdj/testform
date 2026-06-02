"use client";

import { useState, useCallback } from "react";
import type { PaymentMethod } from "@/types";
import ScreenshotUpload from "./ScreenshotUpload";
import QRModal from "./QRModal";
import { QrCode } from "lucide-react";

interface PaymentSectionProps {
  methods: PaymentMethod[];
  selectedMethod: string;
  onMethodChange: (id: string) => void;
  screenshotUrl: string;
  onScreenshotChange: (url: string) => void;
  requireProof: boolean;
}

export default function PaymentSection({
  methods,
  selectedMethod,
  onMethodChange,
  screenshotUrl,
  onScreenshotChange,
  requireProof,
}: PaymentSectionProps) {
  const [qrModal, setQrModal] = useState<{ open: boolean; src: string; name: string }>({
    open: false,
    src: "",
    name: "",
  });

  const activeMethods = methods.filter((m) => m.enabled);
  const selected = activeMethods.find((m) => m.id === selectedMethod);

  const openQR = useCallback(
    (method: PaymentMethod) => {
      if (method.qr_url) {
        setQrModal({ open: true, src: method.qr_url, name: method.name });
      }
    },
    []
  );

  return (
    <div>
      <div className="form-group">
        <label className="form-label">
          Select Payment Method <span className="required">*</span>
        </label>
        <div className="payment-methods">
          {activeMethods.map((method) => (
            <div
              key={method.id}
              className={`payment-method-card ${
                selectedMethod === method.id ? "selected" : ""
              }`}
              onClick={() => onMethodChange(method.id)}
            >
              <div className="name">{method.name}</div>
              <div className="instructions">{method.instructions}</div>
              {method.qr_url && (
                <div
                  className="mt-1"
                  style={{ marginTop: "0.5rem" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    openQR(method);
                  }}
                >
                  <span
                    className="btn btn-sm btn-secondary"
                    style={{ fontSize: "0.75rem" }}
                  >
                    <QrCode size={14} /> View QR Code
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {selected && selected.qr_url && (
        <div className="payment-qr">
          <p style={{ fontSize: "0.875rem", color: "var(--gray-500)", marginBottom: "0.75rem" }}>
            Scan QR code to pay via {selected.name}
          </p>
          <img
            src={selected.qr_url}
            alt={`${selected.name} QR`}
            onClick={() => openQR(selected)}
          />
          <p style={{ fontSize: "0.75rem", color: "var(--gray-400)", marginTop: "0.5rem" }}>
            Click to expand
          </p>
        </div>
      )}

      {requireProof && (
        <div className="form-group">
          <label className="form-label">
            Payment Screenshot <span className="required">*</span>
          </label>
          <p className="form-help" style={{ marginBottom: "0.5rem" }}>
            Upload a screenshot of your completed payment
          </p>
          <ScreenshotUpload value={screenshotUrl} onChange={onScreenshotChange} />
        </div>
      )}

      <QRModal
        src={qrModal.src}
        name={qrModal.name}
        open={qrModal.open}
        onClose={() => setQrModal({ ...qrModal, open: false })}
      />
    </div>
  );
}
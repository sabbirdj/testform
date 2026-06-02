"use client";

import { useState } from "react";
import { X } from "lucide-react";

interface QRModalProps {
  src: string;
  name: string;
  open: boolean;
  onClose: () => void;
}

export default function QRModal({ src, name, open, onClose }: QRModalProps) {
  if (!open) return null;

  return (
    <div className="qr-modal-overlay" onClick={onClose}>
      <button className="qr-modal-close" onClick={onClose}>
        <X size={24} />
      </button>
      <div className="qr-modal-content" onClick={(e) => e.stopPropagation()}>
        <img src={src} alt={`${name} QR Code`} />
        <p>{name} - Tap outside to close</p>
      </div>
    </div>
  );
}
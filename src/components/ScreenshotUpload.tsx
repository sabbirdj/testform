"use client";

import { useState, useRef, useCallback } from "react";
import { Upload, X, Image } from "lucide-react";

interface ScreenshotUploadProps {
  value: string;
  onChange: (url: string) => void;
}

export default function ScreenshotUpload({ value, onChange }: ScreenshotUploadProps) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) return;
      setUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("type", "payment");
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();
        if (data.url) onChange(data.url);
      } catch (err) {
        console.error("Upload failed:", err);
      } finally {
        setUploading(false);
      }
    },
    [onChange]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) uploadFile(file);
    },
    [uploadFile]
  );

  const remove = useCallback(() => {
    onChange("");
    if (inputRef.current) inputRef.current.value = "";
  }, [onChange]);

  if (value) {
    return (
      <div className="screenshot-preview">
        <img src={value} alt="Payment screenshot" />
        <button
          type="button"
          className="btn btn-sm btn-secondary mt-1"
          onClick={remove}
          style={{ marginTop: "0.5rem" }}
        >
          <X size={14} /> Remove
        </button>
      </div>
    );
  }

  return (
    <div
      className="screenshot-upload"
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="photo-upload-input"
        onChange={handleChange}
      />
      {uploading ? (
        <div className="loading-overlay">
          <div className="spinner" />
        </div>
      ) : (
        <>
          <Image size={24} style={{ color: "var(--gray-400)", marginBottom: "0.5rem" }} />
          <p style={{ fontSize: "0.875rem", color: "var(--gray-500)" }}>
            <strong>Click to upload</strong> payment screenshot
          </p>
        </>
      )}
    </div>
  );
}
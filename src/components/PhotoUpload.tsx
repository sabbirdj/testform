"use client";

import { useState, useRef, useCallback } from "react";
import { Camera, Upload, X } from "lucide-react";

interface PhotoUploadProps {
  value: string;
  onChange: (url: string) => void;
}

export default function PhotoUpload({ value, onChange }: PhotoUploadProps) {
  const [dragover, setDragover] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) return;
      setUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("type", "photo");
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

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragover(false);
      const file = e.dataTransfer.files[0];
      if (file) uploadFile(file);
    },
    [uploadFile]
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
      <div className="photo-preview" style={{ margin: "0 auto" }}>
        <img src={value} alt="Applicant photo" />
        <button className="photo-preview-remove" onClick={remove} type="button">
          <X size={12} />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`photo-upload ${dragover ? "dragover" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragover(true);
      }}
      onDragLeave={() => setDragover(false)}
      onDrop={handleDrop}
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
          <div className="photo-upload-icon">
            <Camera size={32} />
          </div>
          <p className="photo-upload-text">
            <strong>Click to upload</strong> or drag and drop
          </p>
          <p className="photo-upload-text" style={{ fontSize: "0.75rem", marginTop: "0.25rem" }}>
            PNG, JPG up to 5MB
          </p>
        </>
      )}
    </div>
  );
}
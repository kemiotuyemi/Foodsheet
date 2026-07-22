"use client";

import { useState } from "react";
import { UploadButton } from "@/utils/uploadthing";
import { X, Image, FileText, Upload } from "lucide-react";

interface FileUploadProps {
  endpoint: "menuImage" | "vendorImage" | "verificationDoc";
  onUploadComplete: (url: string) => void;
  currentImage?: string | null;
  onRemove?: () => void;
  label?: string;
}

export function FileUpload({
  endpoint,
  onUploadComplete,
  currentImage,
  onRemove,
  label,
}: FileUploadProps) {
  const [preview, setPreview] = useState<string | null>(currentImage || null);

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          {label}
        </label>
      )}
      {preview ? (
        <div className="relative overflow-hidden rounded-xl border border-gray-200">
          <img
            src={preview}
            alt="Uploaded file"
            className="h-32 w-full object-cover"
          />
          <button
            type="button"
            onClick={() => {
              setPreview(null);
              onRemove?.();
            }}
            className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-6 text-center transition-colors hover:border-[#1FAA59] hover:bg-[#1FAA59]/5">
          <Upload className="mb-2 h-8 w-8 text-gray-400" />
          <p className="text-sm text-gray-500">
            {endpoint === "verificationDoc"
              ? "Upload document (PDF or image)"
              : "Upload an image"}
          </p>
          <UploadButton
            endpoint={endpoint}
            onClientUploadComplete={(res) => {
              if (res && res[0]?.url) {
                setPreview(res[0].url);
                onUploadComplete(res[0].url);
              }
            }}
            onUploadError={(error: Error) => {
              console.error("Upload error:", error);
            }}
            appearance={{
              button: {
                background: "#1FAA59",
                color: "white",
                borderRadius: "0.75rem",
                fontSize: "14px",
                padding: "8px 16px",
              },
              allowedContent: {
                fontSize: "12px",
                color: "#9CA3AF",
              },
            }}
          />
        </div>
      )}
    </div>
  );
}

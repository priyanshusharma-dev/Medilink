"use client";
import { useState, useRef } from "react";

export default function CameraCapture({ onResult }) {
  const [preview, setPreview]   = useState(null);
  const [loading, setLoading]   = useState(false);
  const [result, setResult]     = useState(null);
  const fileRef = useRef();

  // Convert file to base64
  const toBase64 = (file) =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.readAsDataURL(file);
    });

  const handleCapture = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Show preview
    setPreview(URL.createObjectURL(file));
    setLoading(true);
    setResult(null);

    // Convert to base64 and send to API
    const base64 = await toBase64(file);
    const res = await fetch("/api/analyse-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageBase64: base64 }),
    });

    const data = await res.json();
    setResult(data);
    setLoading(false);

    // Pass result up to parent page
    if (onResult) onResult(data);
  };

  const severityColor = {
    MILD:     "bg-green-600",
    MODERATE: "bg-yellow-500",
    SEVERE:   "bg-red-600",
  };

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-2xl p-5 mt-4">

      <h2 className="text-white font-bold text-lg mb-3">
        📷 Scan Wound / Skin Condition
      </h2>

      {/* Camera Button */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleCapture}
        className="hidden"
      />
      <button
        onClick={() => fileRef.current.click()}
        className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-xl w-full mb-4"
      >
        {preview ? "📷 Retake Photo" : "📷 Open Camera"}
      </button>

      {/* Preview */}
      {preview && (
        <img
          src={preview}
          alt="Captured"
          className="w-full rounded-xl mb-4 max-h-60 object-cover"
        />
      )}

      {/* Loading */}
      {loading && (
        <div className="text-yellow-400 text-sm text-center py-3">
          ⏳ AI analysing image...
        </div>
      )}

      {/* Result */}
      {result && !loading && (
        <div className="bg-gray-800 rounded-xl p-4 space-y-3">

          {/* Severity Badge */}
          <span className={`inline-block px-4 py-1 rounded-full text-white
            font-bold text-sm ${severityColor[result.severity]}`}>
            {result.severity} SEVERITY
          </span>

          {/* Condition */}
          <div>
            <p className="text-gray-400 text-xs mb-1">Condition Observed</p>
            <p className="text-white text-sm">{result.condition}</p>
          </div>

          {/* Recommendation */}
          <div>
            <p className="text-gray-400 text-xs mb-1">Recommendation</p>
            <p className="text-white text-sm">{result.recommendation}</p>
          </div>

          {/* Referral Alert */}
          {result.referral_needed && (
            <div className="bg-red-900 border border-red-500
              rounded-lg p-3 text-red-200 text-sm">
              🚨 Referral needed — SMS alert sent to Dr. Sharma
            </div>
          )}

        </div>
      )}
    </div>
  );
}
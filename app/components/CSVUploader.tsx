import { useState, useRef } from "react";
import { generateCSVTemplate } from "~/utils/csv-parser";

interface CSVUploaderProps {
  onUpload: (file: File) => void;
  isLoading?: boolean;
}

export default function CSVUploader({ onUpload, isLoading = false }: CSVUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type !== "dragleave");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith(".csv")) {
        onUpload(file);
      } else {
        alert("Please upload a CSV file");
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUpload(e.target.files[0]);
    }
  };

  const downloadTemplate = () => {
    const csv = generateCSVTemplate();
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "pricing-rules-template.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        style={{
          border: dragActive ? "2px solid #008060" : "2px dashed #ddd",
          borderRadius: "8px",
          padding: "2rem",
          textAlign: "center",
          backgroundColor: dragActive ? "rgba(0, 128, 96, 0.05)" : "transparent",
          cursor: isLoading ? "not-allowed" : "pointer",
          transition: "all 0.2s",
          opacity: isLoading ? 0.6 : 1,
        }}
      >
        <input
          ref={fileInput}
          type="file"
          accept=".csv"
          onChange={handleChange}
          disabled={isLoading}
          style={{ display: "none" }}
        />

        <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>📄</div>
        <h3 style={{ margin: "0 0 0.5rem 0" }}>
          {dragActive ? "Drop your CSV file here" : "Upload CSV File"}
        </h3>
        <p style={{ margin: "0 0 1rem 0", color: "#666" }}>
          Drag and drop your CSV file here or click to browse
        </p>

        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          disabled={isLoading}
          className="button"
          style={{
            marginRight: "0.5rem",
            cursor: isLoading ? "not-allowed" : "pointer",
          }}
        >
          Select File
        </button>

        <button
          type="button"
          onClick={downloadTemplate}
          disabled={isLoading}
          className="button-secondary"
          style={{
            cursor: isLoading ? "not-allowed" : "pointer",
          }}
        >
          Download Template
        </button>
      </div>

      <div style={{ marginTop: "1.5rem", padding: "1rem", backgroundColor: "#f9f9f9", borderRadius: "4px" }}>
        <h4 style={{ margin: "0 0 0.75rem 0" }}>CSV Format</h4>
        <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.875rem" }}>
          Your CSV file should have the following columns:
        </p>
        <ul style={{ margin: "0.5rem 0 0 1.5rem", fontSize: "0.875rem" }}>
          <li><strong>handle</strong> - Product handle (required)</li>
          <li><strong>combined</strong> - Y or N, whether to combine variant quantities (required)</li>
          <li><strong>qty_1, price_1, qty_2, price_2, ...</strong> - Tier quantities and prices (as many as needed)</li>
        </ul>
        <p style={{ margin: "0.75rem 0 0 0", fontSize: "0.875rem", color: "#666" }}>
          Example: <code style={{ backgroundColor: "#eee", padding: "0.25rem 0.5rem", borderRadius: "2px" }}>handle,combined,qty_1,price_1,qty_2,price_2</code>
        </p>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle2, X, AlertCircle, FileCode } from 'lucide-react';

interface FileUploadZoneProps {
  onFileParsed: (content: string, filename: string, fileType: string) => void;
  acceptedFormats?: string;
  title?: string;
  subtitle?: string;
}

export const FileUploadZone: React.FC<FileUploadZoneProps> = ({
  onFileParsed,
  acceptedFormats = '.csv,.json,.txt,.pdf,.png,.jpg',
  title = 'Upload Technical Datasheet, CSV or Schema File',
  subtitle = 'Supports PDF cutsheets, CSV feeds, JSON schemas & TXT engineering notes',
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileProcess = (file: File) => {
    setUploadedFileName(file.name);
    setFileSize(`${(file.size / 1024).toFixed(1)} KB`);
    setStatusMsg('Parsing file content...');

    const reader = new FileReader();

    if (file.name.endsWith('.json') || file.name.endsWith('.csv') || file.name.endsWith('.txt')) {
      reader.onload = (e) => {
        const text = e.target?.result as string;
        setStatusMsg(`Successfully loaded ${file.name}`);
        onFileParsed(text, file.name, file.type || 'text/plain');
      };
      reader.readAsText(file);
    } else if (file.name.endsWith('.pdf')) {
      // Simulated technical PDF cutsheet parser extraction
      setTimeout(() => {
        const simulatedExtractedText = `[EXTRACTED FROM PDF: ${file.name}]
PRODUCT: High-Efficiency Industrial Helical Gearbox Motor 10HP
MODEL / SKU: GEAR-HE-10HP-460
RATIO: 15:1 Reduction Ratio (116 RPM Output)
VOLTAGE: 230/460V 3-Phase 60Hz Class F Insulation
ENCLOSURE: TEFC IP66 Washdown Resistant
TORQUE RATING: 4,850 in-lbs Continuous
MOUNTING: Foot Mounted ANSI B16.5 Dimensions
STANDARDS: UL Listed, CSA Certified, CE Mark, RoHS Compliant
LUBRICATION: Synthetic ISO VG 220 Pre-Filled (Maintenance-Free 20,000 hrs)`;
        setStatusMsg(`Extracted technical specs from ${file.name}`);
        onFileParsed(simulatedExtractedText, file.name, 'application/pdf');
      }, 500);
    } else {
      // Image or other binary format simulation
      setTimeout(() => {
        const simulatedOcr = `[OCR PARSED: ${file.name}]
NAMEPLATE SPECIFICATIONS:
BRAND: SIEMENS Industry Inc.
TYPE: 1LE1001-1DB43-4AA4
OUTPUT: 15 kW (20 HP) | 1765 RPM | Frame 160L
VOLTS: 460V Delta | 25.5 A | 60Hz | PF 0.86
BEARINGS: Drive End 6309-2ZC3 | Non-Drive End 6209-2ZC3
NEMA Premium Efficiency 93.6% | CSA / UL / CE`;
        setStatusMsg(`OCR extracted specs from ${file.name}`);
        onFileParsed(simulatedOcr, file.name, 'image/ocr');
      }, 600);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleClear = () => {
    setUploadedFileName(null);
    setFileSize('');
    setStatusMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        style={{
          border: isDragging ? '2px dashed var(--primary)' : '2px dashed var(--border-card)',
          borderRadius: 'var(--radius-md)',
          padding: '24px 16px',
          textAlign: 'center',
          background: isDragging ? 'var(--primary-subtle)' : 'var(--bg-surface)',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptedFormats}
          style={{ display: 'none' }}
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              handleFileProcess(e.target.files[0]);
            }
          }}
        />

        <div
          style={{
            padding: '10px',
            borderRadius: '50%',
            background: 'var(--primary-subtle)',
            color: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <UploadCloud size={24} />
        </div>

        <div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#ffffff' }}>
            {title}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '2px' }}>
            {subtitle}
          </div>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          style={{ fontSize: '11px', padding: '4px 10px', marginTop: '4px' }}
          onClick={(e) => {
            e.stopPropagation();
            fileInputRef.current?.click();
          }}
        >
          <FileCode size={13} />
          <span>Browse File</span>
        </button>
      </div>

      {uploadedFileName && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 12px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-card)',
            borderRadius: 'var(--radius-sm)',
            fontSize: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={16} color="var(--primary)" />
            <div>
              <strong style={{ color: '#ffffff' }}>{uploadedFileName}</strong>{' '}
              <span style={{ color: 'var(--text-dim)', fontSize: '11px' }}>({fileSize})</span>
              <div style={{ fontSize: '11px', color: 'var(--success)' }}>{statusMsg}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClear}
            className="btn btn-ghost btn-sm"
            style={{ padding: '2px 6px', color: 'var(--text-dim)' }}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
};

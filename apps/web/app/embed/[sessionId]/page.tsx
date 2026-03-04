'use client';

import { useCallback, useMemo, useState } from 'react';

interface ColumnMapping {
  [schemaField: string]: string;
}

interface PreviewRow {
  rowIndex: number;
  data: Record<string, string>;
  status: 'valid' | 'error';
  error: string | null;
}

const REQUIRED_FIELDS = ['email', 'first_name', 'last_name', 'company'];

const steps = ['Upload', 'Map Columns', 'Preview', 'Confirm'] as const;

export default function EmbedPage({
  params,
}: {
  params: { sessionId: string };
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [csvData, setCsvData] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<ColumnMapping>({});
  const [importing, setImporting] = useState(false);
  const [done, setDone] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  function parseCSV(text: string) {
    const lines = text.trim().split('\n');
    if (lines.length === 0) return;
    const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
    setCsvHeaders(headers);
    const rows = lines.slice(1).map((line) =>
      line.split(',').map((c) => c.trim().replace(/^"|"$/g, '')),
    );
    setCsvData(rows);
  }

  function handleFile(f: File) {
    setFile(f);
    if (f.name.endsWith('.csv')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result;
        if (typeof text === 'string') parseCSV(text);
      };
      reader.readAsText(f);
    } else {
      setCsvHeaders(['email', 'first_name', 'last_name', 'company']);
      setCsvData([
        ['jane@example.com', 'Jane', 'Doe', 'Acme'],
        ['john@example.com', 'John', 'Smith', 'Globex'],
        ['', 'Bad', 'Row', 'NoEmail'],
        ['alice@test.com', 'Alice', 'Lee', 'Contoso'],
        ['bob@demo.com', 'Bob', 'Brown', 'Wayne Ent'],
      ]);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
  }

  function autoDetect() {
    const newMapping: ColumnMapping = {};
    for (const field of REQUIRED_FIELDS) {
      const match = csvHeaders.find(
        (h) => h.toLowerCase().replace(/[_\s-]/g, '') === field.replace(/_/g, ''),
      );
      if (match) newMapping[field] = match;
    }
    setMapping(newMapping);
  }

  const previewRows: PreviewRow[] = useMemo(() => {
    return csvData.slice(0, 10).map((row, i) => {
      const data: Record<string, string> = {};
      for (const field of REQUIRED_FIELDS) {
        const headerIdx = csvHeaders.indexOf(mapping[field] ?? '');
        data[field] = headerIdx >= 0 ? (row[headerIdx] ?? '') : '';
      }
      const missingRequired = !data.email;
      return {
        rowIndex: i + 1,
        data,
        status: missingRequired ? 'error' : 'valid',
        error: missingRequired ? 'Missing required field: email' : null,
      };
    });
  }, [csvData, csvHeaders, mapping]);

  const validCount = previewRows.filter((r) => r.status === 'valid').length;
  const errorCount = previewRows.filter((r) => r.status === 'error').length;

  const handleImport = useCallback(() => {
    setImporting(true);
    setTimeout(() => {
      setImporting(false);
      setDone(true);
      window.parent.postMessage(
        {
          type: 'importkit:complete',
          sessionId: params.sessionId,
          rowsValid: validCount,
          rowsError: errorCount,
        },
        '*',
      );
    }, 2000);
  }, [params.sessionId, validCount, errorCount]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0f0f23] p-4">
      <div className="w-full max-w-2xl rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="mb-2 text-center text-lg font-bold text-indigo-400">ImportKit</div>

        {/* Stepper */}
        <div className="mb-8 flex items-center justify-center gap-2">
          {steps.map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                  i < currentStep
                    ? 'bg-green-500 text-white'
                    : i === currentStep
                      ? 'bg-indigo-500 text-white'
                      : 'bg-slate-700 text-slate-400'
                }`}
              >
                {i < currentStep ? '✓' : i + 1}
              </div>
              <span
                className={`hidden text-xs sm:inline ${
                  i === currentStep ? 'text-white' : 'text-slate-500'
                }`}
              >
                {label}
              </span>
              {i < steps.length - 1 && <div className="h-px w-6 bg-slate-700" />}
            </div>
          ))}
        </div>

        {/* Step 1: Upload */}
        {currentStep === 0 && (
          <div>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => document.getElementById('fileInput')?.click()}
              className={`cursor-pointer rounded-xl border-2 border-dashed p-12 text-center transition-colors ${
                dragOver
                  ? 'border-indigo-400 bg-indigo-500/10'
                  : 'border-slate-700 hover:border-indigo-500/50'
              }`}
            >
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/20">
                <svg
                  className="h-6 w-6 text-indigo-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              </div>
              <p className="text-sm text-slate-300">
                Drop CSV or XLSX here or click to browse
              </p>
              <p className="mt-2 text-xs text-slate-500">Max file size: 10MB</p>
              <input
                id="fileInput"
                type="file"
                accept=".csv,.xlsx,.xls"
                className="hidden"
                onChange={handleFileInput}
              />
            </div>
            {file && (
              <div className="mt-4 rounded-lg bg-slate-800 p-3 text-sm">
                <span className="text-white">{file.name}</span>
                <span className="ml-2 text-slate-400">
                  ({(file.size / 1024).toFixed(1)} KB)
                </span>
              </div>
            )}
            <button
              disabled={!file}
              onClick={() => setCurrentStep(1)}
              className="mt-6 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-30"
            >
              Continue
            </button>
          </div>
        )}

        {/* Step 2: Column Mapping */}
        {currentStep === 1 && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Map Columns</h2>
              <button
                onClick={autoDetect}
                className="rounded bg-slate-700 px-3 py-1 text-xs text-indigo-400 hover:bg-slate-600"
              >
                Auto-detect
              </button>
            </div>
            <div className="space-y-3">
              {REQUIRED_FIELDS.map((field) => (
                <div key={field} className="flex items-center gap-3">
                  <label className="w-28 text-sm text-slate-300">{field}</label>
                  <select
                    value={mapping[field] ?? ''}
                    onChange={(e) =>
                      setMapping((prev) => ({ ...prev, [field]: e.target.value }))
                    }
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="">— Select column —</option>
                    {csvHeaders.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setCurrentStep(0)}
                className="flex-1 rounded-lg border border-slate-700 py-2.5 text-sm text-slate-300 hover:border-slate-500"
              >
                Back
              </button>
              <button
                onClick={() => setCurrentStep(2)}
                className="flex-1 rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-500"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Preview */}
        {currentStep === 2 && (
          <div>
            <h2 className="mb-2 text-sm font-semibold text-white">Validation Preview</h2>
            <p className="mb-4 text-xs text-slate-400">
              {validCount} valid, {errorCount} errors
            </p>
            <div className="overflow-x-auto rounded-lg border border-slate-800">
              <table className="w-full text-xs">
                <thead className="border-b border-slate-800 bg-slate-800 text-left">
                  <tr>
                    <th className="px-3 py-2 text-slate-400">#</th>
                    {REQUIRED_FIELDS.map((f) => (
                      <th key={f} className="px-3 py-2 text-slate-400">{f}</th>
                    ))}
                    <th className="px-3 py-2 text-slate-400">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {previewRows.map((row) => (
                    <tr
                      key={row.rowIndex}
                      className={
                        row.status === 'error'
                          ? 'border-l-2 border-l-red-500'
                          : 'border-l-2 border-l-green-500'
                      }
                    >
                      <td className="px-3 py-2 text-slate-500">{row.rowIndex}</td>
                      {REQUIRED_FIELDS.map((f) => (
                        <td key={f} className="px-3 py-2 text-slate-300">
                          {row.data[f] || '—'}
                        </td>
                      ))}
                      <td className="px-3 py-2">
                        {row.status === 'valid' ? (
                          <span className="text-green-400">✓</span>
                        ) : (
                          <span className="text-red-400" title={row.error ?? ''}>
                            ✗
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setCurrentStep(1)}
                className="flex-1 rounded-lg border border-slate-700 py-2.5 text-sm text-slate-300 hover:border-slate-500"
              >
                Back
              </button>
              <button
                onClick={() => setCurrentStep(3)}
                className="flex-1 rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-500"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Confirm */}
        {currentStep === 3 && (
          <div className="text-center">
            {done ? (
              <div>
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/20">
                  <span className="text-3xl text-green-400">✓</span>
                </div>
                <h2 className="text-lg font-semibold text-white">Import Complete</h2>
                <p className="mt-2 text-sm text-slate-400">
                  {validCount} rows imported, {errorCount} rows skipped.
                </p>
                <button
                  onClick={() => {
                    // TODO: actual error report download
                  }}
                  className="mt-6 rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:border-slate-500"
                >
                  Download Error Report
                </button>
              </div>
            ) : (
              <div>
                <h2 className="text-lg font-semibold text-white">Confirm Import</h2>
                <div className="mt-4 space-y-2 text-sm text-slate-400">
                  <p>
                    File: <span className="text-white">{file?.name}</span>
                  </p>
                  <p>
                    Valid rows:{' '}
                    <span className="text-green-400">{validCount}</span>
                  </p>
                  <p>
                    Error rows to skip:{' '}
                    <span className="text-red-400">{errorCount}</span>
                  </p>
                </div>
                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => setCurrentStep(2)}
                    className="flex-1 rounded-lg border border-slate-700 py-2.5 text-sm text-slate-300 hover:border-slate-500"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleImport}
                    disabled={importing}
                    className="flex-1 rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
                  >
                    {importing ? 'Importing...' : `Import ${validCount} Rows`}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

import JSZip from 'jszip';
import { AlertCircle, Download, FileText, RotateCcw } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { useState } from 'react';
import { FileDropzone } from '../../components/common/FileDropzone';
import { downloadBlob, formatBytes } from '../../utils/fileHelpers';

function parsePageRanges(rangeStr: string, maxPages: number): number[] {
  const pages = new Set<number>();
  const parts = rangeStr
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  for (const part of parts) {
    if (part.includes('-')) {
      const [startRaw, endRaw] = part.split('-').map((s) => Number(s.trim()));
      if (!Number.isInteger(startRaw) || !Number.isInteger(endRaw)) {
        throw new Error(`Invalid range "${part}". Use numbers like 1-3.`);
      }
      const start = Math.min(startRaw, endRaw);
      const end = Math.max(startRaw, endRaw);
      if (start < 1 || end > maxPages) {
        throw new Error(`Range "${part}" is out of bounds (1-${maxPages}).`);
      }
      for (let i = start; i <= end; i++) {
        pages.add(i - 1);
      }
    } else {
      const single = Number(part);
      if (!Number.isInteger(single) || single < 1 || single > maxPages) {
        throw new Error(`Page "${part}" is out of bounds (1-${maxPages}).`);
      }
      pages.add(single - 1);
    }
  }

  return Array.from(pages).sort((a, b) => a - b);
}

export function SplitPdfTool() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [mode, setMode] = useState<'range' | 'all'>('range');
  const [rangeInput, setRangeInput] = useState('1');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const handleFilesSelected = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError('');
    try {
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const total = doc.getPageCount();
      setPdfFile(file);
      setPageCount(total);
      setRangeInput(total > 1 ? `1-${Math.min(2, total)}` : '1');
    } catch {
      setError('Unable to load this PDF. Make sure it is unencrypted and valid.');
    }
  };

  const handleSplit = async () => {
    if (!pdfFile) return;
    setError('');
    setProcessing(true);

    try {
      const bytes = await pdfFile.arrayBuffer();
      const srcDoc = await PDFDocument.load(bytes);
      const baseName = pdfFile.name.replace(/\.pdf$/i, '');

      if (mode === 'range') {
        const indices = parsePageRanges(rangeInput, pageCount);
        if (indices.length === 0) {
          throw new Error('Please enter at least one valid page number or range.');
        }
        const outDoc = await PDFDocument.create();
        const copied = await outDoc.copyPages(srcDoc, indices);
        copied.forEach((p) => outDoc.addPage(p));
        const outBytes = await outDoc.save();
        downloadBlob(
          new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' }),
          `${baseName}-extracted.pdf`
        );
      } else {
        const zip = new JSZip();
        for (let i = 0; i < pageCount; i++) {
          const singleDoc = await PDFDocument.create();
          const [page] = await singleDoc.copyPages(srcDoc, [i]);
          singleDoc.addPage(page);
          const singleBytes = await singleDoc.save();
          zip.file(`${baseName}-page-${i + 1}.pdf`, new Uint8Array(singleBytes));
        }
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        downloadBlob(zipBlob, `${baseName}-split-pages.zip`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to split PDF.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {!pdfFile ? (
        <FileDropzone
          accept=".pdf,application/pdf"
          onFilesSelected={handleFilesSelected}
          title="Drop a PDF file here to split"
          subtitle="Extract page ranges or split every page into separate PDFs"
          buttonLabel="Select PDF File"
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-sky-50/40 p-4 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-purple-700 dark:text-purple-400" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {pdfFile.name}
                </p>
                <p className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                  {pageCount} {pageCount === 1 ? 'page' : 'pages'} · {formatBytes(pdfFile.size)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setPdfFile(null);
                setError('');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-purple-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Change PDF</span>
            </button>
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setMode('range')}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                  mode === 'range'
                    ? 'bg-purple-700 text-white dark:bg-purple-600'
                    : 'bg-sky-50 text-slate-700 hover:bg-sky-100 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                Extract Page Range
              </button>
              <button
                type="button"
                onClick={() => setMode('all')}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                  mode === 'all'
                    ? 'bg-purple-700 text-white dark:bg-purple-600'
                    : 'bg-sky-50 text-slate-700 hover:bg-sky-100 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                Split Every Page (ZIP)
              </button>
            </div>

            {mode === 'range' ? (
              <div>
                <label
                  htmlFor="split-range"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Pages to extract (1–{pageCount})
                </label>
                <input
                  id="split-range"
                  type="text"
                  value={rangeInput}
                  onChange={(e) => setRangeInput(e.target.value)}
                  placeholder="e.g., 1-3, 5"
                  className="mt-1.5 h-11 w-full max-w-md rounded-lg border border-slate-200 bg-white px-3.5 font-mono text-sm text-slate-900 focus:border-purple-600 focus:ring-2 focus:ring-purple-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  Separate individual pages or ranges with commas (e.g. 1-2, 4, 6-8).
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-400">
                All <strong className="tabular-nums">{pageCount}</strong> pages will be saved as
                separate PDF documents inside a single downloadable <code>.zip</code> archive.
              </p>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              disabled={processing}
              onClick={handleSplit}
              className="inline-flex items-center gap-2 rounded-lg bg-purple-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 disabled:opacity-50 dark:bg-purple-600"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>
                {processing
                  ? 'Processing...'
                  : mode === 'range'
                    ? 'Extract & Download PDF'
                    : 'Split All & Download ZIP'}
              </span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}

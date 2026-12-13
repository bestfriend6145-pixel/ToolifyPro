import { AlertCircle, ArrowDown, ArrowUp, Download, FileText, Trash2 } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { useState } from 'react';
import { FileDropzone } from '../../components/common/FileDropzone';
import { downloadBlob, formatBytes } from '../../utils/fileHelpers';

interface PdfItem {
  id: string;
  file: File;
  pageCount: number;
}

export function MergePdfTool() {
  const [pdfItems, setPdfItems] = useState<PdfItem[]>([]);
  const [merging, setMerging] = useState(false);
  const [error, setError] = useState('');

  const handleFilesSelected = async (files: File[]) => {
    setError('');
    const newItems: PdfItem[] = [];

    for (const file of files) {
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        setError(`"${file.name}" is not a valid PDF file.`);
        continue;
      }
      try {
        const buffer = await file.arrayBuffer();
        const doc = await PDFDocument.load(buffer, { ignoreEncryption: false });
        newItems.push({
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          file,
          pageCount: doc.getPageCount(),
        });
      } catch {
        setError(
          `Could not read "${file.name}". Encrypted or password-protected PDFs cannot be merged directly.`
        );
      }
    }

    if (newItems.length > 0) {
      setPdfItems((prev) => [...prev, ...newItems]);
    }
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= pdfItems.length) return;
    setPdfItems((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleMerge = async () => {
    if (pdfItems.length < 2) {
      setError('Please add at least 2 PDF files to merge.');
      return;
    }
    setError('');
    setMerging(true);

    try {
      const mergedPdf = await PDFDocument.create();
      for (const item of pdfItems) {
        const bytes = await item.file.arrayBuffer();
        const srcDoc = await PDFDocument.load(bytes);
        const copiedPages = await mergedPdf.copyPages(srcDoc, srcDoc.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }
      const mergedBytes = await mergedPdf.save();
      const blob = new Blob([new Uint8Array(mergedBytes)], { type: 'application/pdf' });
      downloadBlob(blob, 'toolifypro-merged.pdf');
    } catch {
      setError('Failed to merge one or more PDF files. Ensure they are valid unencrypted PDFs.');
    } finally {
      setMerging(false);
    }
  };

  const totalPages = pdfItems.reduce((sum, item) => sum + item.pageCount, 0);

  return (
    <div className="space-y-6">
      <FileDropzone
        accept=".pdf,application/pdf"
        multiple
        onFilesSelected={handleFilesSelected}
        title="Drop PDF files here to merge"
        subtitle="Select multiple PDFs, reorder them, and combine into one document locally"
        buttonLabel="Add PDF Files"
      />

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {pdfItems.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Merge Queue · <span className="tabular-nums">{pdfItems.length}</span> files (
              <span className="tabular-nums">{totalPages}</span> total pages)
            </p>
            <button
              type="button"
              onClick={() => setPdfItems([])}
              className="text-xs font-medium text-red-600 hover:underline dark:text-red-400"
            >
              Clear Queue
            </button>
          </div>

          <ul className="space-y-2.5">
            {pdfItems.map((item, idx) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="tabular-nums flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-sky-50 text-xs font-bold text-purple-700 dark:bg-slate-800 dark:text-purple-300">
                    {idx + 1}
                  </span>
                  <FileText className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                      {item.file.name}
                    </p>
                    <p className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                      {item.pageCount} {item.pageCount === 1 ? 'page' : 'pages'} ·{' '}
                      {formatBytes(item.file.size)}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    aria-label="Move up"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-purple-400 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === pdfItems.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    aria-label="Move down"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-purple-400 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPdfItems((prev) => prev.filter((x) => x.id !== item.id))}
                    aria-label={`Remove ${item.file.name}`}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-red-300 hover:text-red-600 dark:border-slate-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={merging || pdfItems.length < 2}
              onClick={handleMerge}
              className="inline-flex items-center gap-2 rounded-lg bg-purple-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-purple-600 dark:hover:bg-purple-500"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{merging ? 'Merging PDFs...' : 'Merge & Download PDF'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

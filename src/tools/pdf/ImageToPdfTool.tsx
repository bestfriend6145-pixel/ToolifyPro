import { AlertCircle, ArrowDown, ArrowUp, Download, Trash2 } from 'lucide-react';
import { PageSizes, PDFDocument } from 'pdf-lib';
import { useEffect, useState } from 'react';
import { FileDropzone } from '../../components/common/FileDropzone';
import { downloadBlob, formatBytes } from '../../utils/fileHelpers';

interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
}

export function ImageToPdfTool() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [pageSize, setPageSize] = useState<'A4' | 'Letter' | 'Fit'>('A4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [margin, setMargin] = useState<0 | 20 | 40>(20);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
  }, [images]);

  const handleFilesSelected = (files: File[]) => {
    setError('');
    const valid: ImageItem[] = [];
    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        setError(`"${file.name}" is not a supported image.`);
        continue;
      }
      valid.push({
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }
    if (valid.length > 0) {
      setImages((prev) => [...prev, ...valid]);
    }
  };

  const moveItem = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const fileToPngBytes = (file: File): Promise<Uint8Array> => {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(async (blob) => {
          URL.revokeObjectURL(url);
          if (!blob) {
            reject(new Error('Conversion failed'));
            return;
          }
          resolve(new Uint8Array(await blob.arrayBuffer()));
        }, 'image/png');
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error(`Could not load ${file.name}`));
      };
      img.src = url;
    });
  };

  const handleGeneratePdf = async () => {
    if (images.length === 0) return;
    setError('');
    setCreating(true);

    try {
      const pdfDoc = await PDFDocument.create();

      for (const item of images) {
        const isJpg =
          item.file.type === 'image/jpeg' || /\.(jpe?g)$/i.test(item.file.name);
        const isPng =
          item.file.type === 'image/png' || /\.png$/i.test(item.file.name);

        const embedded = isJpg
          ? await pdfDoc.embedJpg(await item.file.arrayBuffer())
          : isPng
            ? await pdfDoc.embedPng(await item.file.arrayBuffer())
            : await pdfDoc.embedPng(await fileToPngBytes(item.file));

        const imgW = embedded.width;
        const imgH = embedded.height;

        if (pageSize === 'Fit') {
          const page = pdfDoc.addPage([imgW + margin * 2, imgH + margin * 2]);
          page.drawImage(embedded, {
            x: margin,
            y: margin,
            width: imgW,
            height: imgH,
          });
        } else {
          const baseDims = pageSize === 'A4' ? PageSizes.A4 : PageSizes.Letter;
          const [pw, ph] =
            orientation === 'portrait'
              ? [baseDims[0], baseDims[1]]
              : [baseDims[1], baseDims[0]];

          const page = pdfDoc.addPage([pw, ph]);
          const maxW = Math.max(10, pw - margin * 2);
          const maxH = Math.max(10, ph - margin * 2);
          const scale = Math.min(maxW / imgW, maxH / imgH);
          const drawW = imgW * scale;
          const drawH = imgH * scale;
          const x = (pw - drawW) / 2;
          const y = (ph - drawH) / 2;

          page.drawImage(embedded, { x, y, width: drawW, height: drawH });
        }
      }

      const outBytes = await pdfDoc.save();
      downloadBlob(
        new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' }),
        'toolifypro-images.pdf'
      );
    } catch {
      setError('Failed to create PDF. Ensure all selected files are valid images.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/jpeg,image/png,image/webp"
        multiple
        onFilesSelected={handleFilesSelected}
        title="Drop JPG, PNG, or WebP images here"
        subtitle="Combine multiple photos into a clean multi-page PDF document"
        buttonLabel="Add Images"
      />

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {images.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-sky-50/40 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900/50">
            <div>
              <label
                htmlFor="pdf-page-size"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Page Size
              </label>
              <select
                id="pdf-page-size"
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as 'A4' | 'Letter' | 'Fit')}
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="A4">A4</option>
                <option value="Letter">US Letter</option>
                <option value="Fit">Fit to Image</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="pdf-orientation"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Orientation
              </label>
              <select
                id="pdf-orientation"
                disabled={pageSize === 'Fit'}
                value={orientation}
                onChange={(e) =>
                  setOrientation(e.target.value as 'portrait' | 'landscape')
                }
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="pdf-margin"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Page Margin
              </label>
              <select
                id="pdf-margin"
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value) as 0 | 20 | 40)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value={0}>No Margin</option>
                <option value={20}>Small Margin</option>
                <option value={40}>Wide Margin</option>
              </select>
            </div>
          </div>

          <ul className="space-y-2.5">
            {images.map((item, idx) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                      {item.file.name}
                    </p>
                    <p className="tabular-nums text-xs text-slate-500">
                      Page {idx + 1} · {formatBytes(item.file.size)}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    aria-label="Move image up"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-purple-400 disabled:opacity-40 dark:border-slate-700"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === images.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    aria-label="Move image down"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-purple-400 disabled:opacity-40 dark:border-slate-700"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(item.previewUrl);
                      setImages((prev) => prev.filter((x) => x.id !== item.id));
                    }}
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
              disabled={creating}
              onClick={handleGeneratePdf}
              className="inline-flex items-center gap-2 rounded-lg bg-purple-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 disabled:opacity-50 dark:bg-purple-600"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{creating ? 'Creating PDF...' : 'Create & Download PDF'}</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}

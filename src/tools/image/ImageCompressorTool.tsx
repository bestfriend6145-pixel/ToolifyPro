import { AlertCircle, Download, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FileDropzone } from '../../components/common/FileDropzone';
import { downloadBlob, formatBytes } from '../../utils/fileHelpers';

export function ImageCompressorTool() {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [dimensions, setDimensions] = useState<{ w: number; h: number } | null>(null);
  const [quality, setQuality] = useState(75);
  const [outputMime, setOutputMime] = useState<'image/jpeg' | 'image/webp' | 'image/png'>(
    'image/jpeg'
  );
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  const [compressedUrl, setCompressedUrl] = useState('');
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      if (compressedUrl) URL.revokeObjectURL(compressedUrl);
    };
  }, [sourceUrl, compressedUrl]);

  const compressImage = (
    file: File,
    q: number,
    mime: 'image/jpeg' | 'image/webp' | 'image/png'
  ) => {
    setError('');
    setProcessing(true);
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();

    img.onload = () => {
      setDimensions({ w: img.naturalWidth, h: img.naturalHeight });
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setError('Unable to initialize browser Canvas context.');
        setProcessing(false);
        URL.revokeObjectURL(objectUrl);
        return;
      }

      if (mime === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);

      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(objectUrl);
          if (!blob) {
            setError('Compression failed for this image format.');
            setProcessing(false);
            return;
          }
          setCompressedBlob(blob);
          setCompressedUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return URL.createObjectURL(blob);
          });
          setProcessing(false);
        },
        mime,
        q / 100
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setError('Could not read the selected file. Please upload a valid JPG, PNG, or WebP image.');
      setProcessing(false);
    };

    img.src = objectUrl;
  };

  const handleFilesSelected = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    const nextUrl = URL.createObjectURL(file);
    setSourceUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return nextUrl;
    });
    setSourceFile(file);
    compressImage(file, quality, outputMime);
  };

  const handleQualityChange = (nextQ: number) => {
    setQuality(nextQ);
    if (sourceFile) compressImage(sourceFile, nextQ, outputMime);
  };

  const handleFormatChange = (nextMime: 'image/jpeg' | 'image/webp' | 'image/png') => {
    setOutputMime(nextMime);
    if (sourceFile) compressImage(sourceFile, quality, nextMime);
  };

  const savingsPct =
    sourceFile && compressedBlob
      ? Math.round(((sourceFile.size - compressedBlob.size) / sourceFile.size) * 100)
      : 0;

  const extension =
    outputMime === 'image/webp' ? 'webp' : outputMime === 'image/png' ? 'png' : 'jpg';

  return (
    <div className="space-y-6">
      {!sourceFile ? (
        <FileDropzone
          accept="image/jpeg,image/png,image/webp"
          onFilesSelected={handleFilesSelected}
          title="Drop an image here to compress"
          subtitle="Supports JPG, PNG, and WebP · Processed locally in your browser"
          buttonLabel="Select Image"
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-sky-50/40 p-5 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/50">
            <div>
              <div className="flex items-center justify-between text-sm font-medium text-slate-700 dark:text-slate-300">
                <label htmlFor="compress-quality">Compression Quality</label>
                <span className="tabular-nums font-bold text-purple-700 dark:text-purple-300">
                  {quality}%
                </span>
              </div>
              <input
                id="compress-quality"
                type="range"
                min={10}
                max={100}
                value={quality}
                onChange={(e) => handleQualityChange(Number(e.target.value))}
                className="mt-2 w-full accent-purple-700"
              />
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Lower quality reduces file size further (applies to JPG and WebP).
              </p>
            </div>

            <div className="flex flex-col justify-between gap-3">
              <div>
                <label
                  htmlFor="compress-format"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Output Format
                </label>
                <select
                  id="compress-format"
                  value={outputMime}
                  onChange={(e) =>
                    handleFormatChange(
                      e.target.value as 'image/jpeg' | 'image/webp' | 'image/png'
                    )
                  }
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="image/jpeg">JPG (Best for Photos)</option>
                  <option value="image/webp">WebP (Smallest Web Size)</option>
                  <option value="image/png">PNG (Lossless)</option>
                </select>
              </div>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {/* Size Comparison Stats */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs text-slate-500 dark:text-slate-400">Original Size</div>
              <div className="tabular-nums mt-1 text-lg font-bold text-slate-900 dark:text-white">
                {formatBytes(sourceFile.size)}
              </div>
              {dimensions && (
                <div className="tabular-nums text-xs text-slate-500">
                  {dimensions.w} × {dimensions.h} px
                </div>
              )}
            </div>

            <div className="rounded-xl border border-purple-200 bg-purple-50/50 p-4 dark:border-purple-900 dark:bg-purple-950/30">
              <div className="text-xs text-slate-500 dark:text-slate-400">Compressed Size</div>
              <div className="tabular-nums mt-1 text-lg font-bold text-purple-700 dark:text-purple-300">
                {processing ? 'Compressing...' : compressedBlob ? formatBytes(compressedBlob.size) : '—'}
              </div>
              <div className="text-xs text-slate-500 uppercase">{extension}</div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs text-slate-500 dark:text-slate-400">Size Reduction</div>
              <div
                className={`tabular-nums mt-1 text-lg font-bold ${
                  savingsPct > 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {savingsPct > 0 ? `-${savingsPct}%` : `${Math.abs(savingsPct)}% larger`}
              </div>
              <div className="text-xs text-slate-500">
                {savingsPct <= 0 ? 'Try WebP or lower quality' : 'Optimized'}
              </div>
            </div>
          </div>

          {compressedUrl && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Compressed Preview
              </p>
              <img
                src={compressedUrl}
                alt="Compressed result preview"
                className="mx-auto max-h-80 rounded-lg object-contain"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setSourceFile(null);
                setCompressedBlob(null);
                setError('');
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-purple-400 dark:border-slate-700 dark:text-slate-300"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Compress Another Image</span>
            </button>

            <button
              type="button"
              disabled={!compressedBlob || processing}
              onClick={() => {
                if (!compressedBlob || !sourceFile) return;
                const base = sourceFile.name.replace(/\.[^.]+$/, '');
                downloadBlob(compressedBlob, `${base}-compressed.${extension}`);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-purple-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 disabled:opacity-50 dark:bg-purple-600 dark:hover:bg-purple-500"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download Compressed Image</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}

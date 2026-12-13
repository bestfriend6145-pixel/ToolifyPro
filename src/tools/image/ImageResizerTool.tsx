import { AlertCircle, Download, Lock, RotateCcw, Unlock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FileDropzone } from '../../components/common/FileDropzone';
import { downloadBlob, formatBytes } from '../../utils/fileHelpers';

const PRESETS = [
  { label: 'HD 1280×720', w: 1280, h: 720 },
  { label: 'Full HD 1920×1080', w: 1920, h: 1080 },
  { label: 'Square 1080×1080', w: 1080, h: 1080 },
  { label: 'OG Card 1200×630', w: 1200, h: 630 },
];

export function ImageResizerTool() {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceImage, setSourceImage] = useState<HTMLImageElement | null>(null);
  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [lockRatio, setLockRatio] = useState(true);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [resultUrl]);

  const handleFiles = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }
    setError('');
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      setSourceFile(file);
      setSourceImage(img);
      setOrigW(img.naturalWidth);
      setOrigH(img.naturalHeight);
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
      setResultBlob(null);
      setResultUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return '';
      });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError('Failed to decode this image.');
    };
    img.src = url;
  };

  const updateWidth = (nextW: number) => {
    const safeW = Math.max(1, Math.min(8000, nextW || 1));
    setWidth(safeW);
    if (lockRatio && origW > 0) {
      setHeight(Math.max(1, Math.round((safeW / origW) * origH)));
    }
  };

  const updateHeight = (nextH: number) => {
    const safeH = Math.max(1, Math.min(8000, nextH || 1));
    setHeight(safeH);
    if (lockRatio && origH > 0) {
      setWidth(Math.max(1, Math.round((safeH / origH) * origW)));
    }
  };

  const handleResize = () => {
    if (!sourceImage) return;
    setError('');
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setError('Unable to create image canvas.');
      return;
    }
    if (format === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(sourceImage, 0, 0, width, height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setError('Could not export resized image.');
          return;
        }
        setResultBlob(blob);
        setResultUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
      },
      format,
      0.92
    );
  };

  const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';

  return (
    <div className="space-y-6">
      {!sourceFile ? (
        <FileDropzone
          accept="image/*"
          onFilesSelected={handleFiles}
          title="Upload an image to resize"
          subtitle="JPG, PNG, WebP, or GIF · Resized directly in your browser"
          buttonLabel="Select Image"
        />
      ) : (
        <>
          <div className="rounded-xl border border-slate-200 bg-sky-50/40 p-5 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span>
                Original: <strong className="tabular-nums">{origW} × {origH} px</strong> (
                {formatBytes(sourceFile.size)})
              </span>
              <button
                type="button"
                onClick={() => setLockRatio((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-medium transition-colors ${
                  lockRatio
                    ? 'border-purple-300 bg-purple-50 text-purple-700 dark:border-purple-700 dark:bg-purple-950/60 dark:text-purple-300'
                    : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {lockRatio ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                <span>{lockRatio ? 'Aspect Ratio Locked' : 'Aspect Ratio Unlocked'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="resize-width"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Width (px)
                </label>
                <input
                  id="resize-width"
                  type="number"
                  min={1}
                  max={8000}
                  value={width}
                  onChange={(e) => updateWidth(Number(e.target.value))}
                  className="tabular-nums mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="resize-height"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Height (px)
                </label>
                <input
                  id="resize-height"
                  type="number"
                  min={1}
                  max={8000}
                  value={height}
                  onChange={(e) => updateHeight(Number(e.target.value))}
                  className="tabular-nums mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="resize-format"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Output Format
                </label>
                <select
                  id="resize-format"
                  value={format}
                  onChange={(e) =>
                    setFormat(e.target.value as 'image/png' | 'image/jpeg' | 'image/webp')
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <option value="image/png">PNG</option>
                  <option value="image/jpeg">JPG</option>
                  <option value="image/webp">WebP</option>
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500">Quick Scale:</span>
              {[25, 50, 75].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => {
                    setWidth(Math.max(1, Math.round((origW * pct) / 100)));
                    setHeight(Math.max(1, Math.round((origH * pct) / 100)));
                  }}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-purple-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {pct}%
                </button>
              ))}
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setLockRatio(false);
                    setWidth(p.w);
                    setHeight(p.h);
                  }}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-purple-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setSourceFile(null);
                setResultBlob(null);
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-purple-400 dark:border-slate-700 dark:text-slate-300"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Choose Different Image</span>
            </button>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleResize}
                className="rounded-lg bg-purple-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 dark:bg-purple-600 dark:hover:bg-purple-500"
              >
                Resize Image
              </button>

              {resultBlob && (
                <button
                  type="button"
                  onClick={() => {
                    const base = sourceFile.name.replace(/\.[^.]+$/, '');
                    downloadBlob(resultBlob, `${base}-${width}x${height}.${ext}`);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download ({formatBytes(resultBlob.size)})</span>
                </button>
              )}
            </div>
          </div>

          {resultUrl && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="tabular-nums mb-3 text-xs font-medium text-slate-500">
                Resized Preview · {width} × {height} px
              </p>
              <img
                src={resultUrl}
                alt="Resized preview"
                className="mx-auto max-h-80 rounded-lg object-contain"
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}

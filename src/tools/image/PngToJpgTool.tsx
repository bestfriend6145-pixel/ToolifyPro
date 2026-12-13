import { AlertCircle, Download, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FileDropzone } from '../../components/common/FileDropzone';
import { downloadBlob, formatBytes } from '../../utils/fileHelpers';

export function PngToJpgTool() {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [quality, setQuality] = useState(90);
  const [jpgBlob, setJpgBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const convert = (file: File, fill: string, q: number) => {
    setError('');
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        setError('Unable to access Canvas 2D context.');
        return;
      }
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);

      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(url);
          if (!blob) {
            setError('Failed to convert PNG to JPG.');
            return;
          }
          setJpgBlob(blob);
          setPreviewUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return URL.createObjectURL(blob);
          });
        },
        'image/jpeg',
        q / 100
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError('Invalid PNG image file.');
    };
    img.src = url;
  };

  const handleFilesSelected = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid PNG file.');
      return;
    }
    setSourceFile(file);
    convert(file, bgColor, quality);
  };

  return (
    <div className="space-y-6">
      {!sourceFile ? (
        <FileDropzone
          accept=".png,image/png"
          onFilesSelected={handleFilesSelected}
          title="Drop a PNG file here to convert to JPG"
          subtitle="Choose transparency fill color and JPEG quality"
          buttonLabel="Select PNG Image"
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-sky-50/40 p-5 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/50">
            <div>
              <label
                htmlFor="png-bg-color"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Transparency Background Fill
              </label>
              <div className="mt-2 flex items-center gap-3">
                <input
                  id="png-bg-color"
                  type="color"
                  value={bgColor}
                  onChange={(e) => {
                    setBgColor(e.target.value);
                    convert(sourceFile, e.target.value, quality);
                  }}
                  className="h-10 w-14 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
                />
                <span className="font-mono text-xs text-slate-600 dark:text-slate-300">
                  {bgColor.toUpperCase()}
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm font-medium text-slate-700 dark:text-slate-300">
                <label htmlFor="jpg-quality">JPG Quality</label>
                <span className="tabular-nums font-bold text-purple-700 dark:text-purple-300">
                  {quality}%
                </span>
              </div>
              <input
                id="jpg-quality"
                type="range"
                min={20}
                max={100}
                value={quality}
                onChange={(e) => {
                  const q = Number(e.target.value);
                  setQuality(q);
                  convert(sourceFile, bgColor, q);
                }}
                className="mt-2 w-full accent-purple-700"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {previewUrl && jpgBlob && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span>
                  PNG ({formatBytes(sourceFile.size)}) → JPG ({formatBytes(jpgBlob.size)})
                </span>
              </div>
              <img
                src={previewUrl}
                alt="Converted JPG preview"
                className="mx-auto max-h-80 rounded-lg object-contain"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setSourceFile(null);
                setJpgBlob(null);
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-purple-400 dark:border-slate-700 dark:text-slate-300"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Convert Another PNG</span>
            </button>

            <button
              type="button"
              disabled={!jpgBlob}
              onClick={() => {
                if (!jpgBlob || !sourceFile) return;
                const base = sourceFile.name.replace(/\.[^.]+$/, '');
                downloadBlob(jpgBlob, `${base}.jpg`);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-purple-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 disabled:opacity-50 dark:bg-purple-600"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download JPG</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}

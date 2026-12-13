import { AlertCircle, Download, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FileDropzone } from '../../components/common/FileDropzone';
import { downloadBlob, formatBytes } from '../../utils/fileHelpers';

interface ConvertedItem {
  id: string;
  originalName: string;
  originalSize: number;
  pngBlob: Blob;
  previewUrl: string;
  width: number;
  height: number;
}

export function JpgToPngTool() {
  const [items, setItems] = useState<ConvertedItem[]>([]);
  const [error, setError] = useState('');
  const [converting, setConverting] = useState(false);

  useEffect(() => {
    return () => {
      items.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, [items]);

  const convertFileToPng = (file: File): Promise<ConvertedItem> => {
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
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0);
        canvas.toBlob((blob) => {
          URL.revokeObjectURL(url);
          if (!blob) {
            reject(new Error(`Failed to convert ${file.name}`));
            return;
          }
          resolve({
            id: `${file.name}-${Date.now()}-${Math.random()}`,
            originalName: file.name,
            originalSize: file.size,
            pngBlob: blob,
            previewUrl: URL.createObjectURL(blob),
            width: img.naturalWidth,
            height: img.naturalHeight,
          });
        }, 'image/png');
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error(`${file.name} is not a valid image.`));
      };
      img.src = url;
    });
  };

  const handleFilesSelected = async (files: File[]) => {
    setError('');
    setConverting(true);
    try {
      const validFiles = files.filter(
        (f) => f.type === 'image/jpeg' || /\.(jpe?g)$/i.test(f.name) || f.type.startsWith('image/')
      );
      if (validFiles.length === 0) {
        setError('Please select one or more JPG or JPEG image files.');
        setConverting(false);
        return;
      }
      const results = await Promise.all(validFiles.map(convertFileToPng));
      setItems((prev) => [...prev, ...results]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed.');
    } finally {
      setConverting(false);
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept=".jpg,.jpeg,image/jpeg"
        multiple
        onFilesSelected={handleFilesSelected}
        title="Drop JPG / JPEG files here to convert to PNG"
        subtitle="Batch conversion supported · 100% browser-based"
        buttonLabel={converting ? 'Converting...' : 'Select JPG Images'}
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

      {items.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Converted PNG Files ({items.length})
            </h3>
            <button
              type="button"
              onClick={() => {
                items.forEach((it) => URL.revokeObjectURL(it.previewUrl));
                setItems([]);
              }}
              className="text-xs font-medium text-red-600 hover:underline dark:text-red-400"
            >
              Clear All
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {items.map((item) => {
              const outName = `${item.originalName.replace(/\.[^.]+$/, '')}.png`;
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={item.previewUrl}
                      alt={outName}
                      className="h-14 w-14 shrink-0 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {outName}
                      </p>
                      <p className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                        {item.width} × {item.height} px · JPG {formatBytes(item.originalSize)} → PNG{' '}
                        {formatBytes(item.pngBlob.size)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => downloadBlob(item.pngBlob, outName)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-purple-700 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-800 dark:bg-purple-600"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download PNG</span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${outName}`}
                      onClick={() => {
                        URL.revokeObjectURL(item.previewUrl);
                        setItems((prev) => prev.filter((x) => x.id !== item.id));
                      }}
                      className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-red-300 hover:text-red-600 dark:border-slate-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

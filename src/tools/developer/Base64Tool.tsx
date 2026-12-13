import { AlertCircle, Download, RotateCcw, Upload } from 'lucide-react';
import React, { useState } from 'react';
import { CopyButton } from '../../components/common/CopyButton';
import { downloadTextFile } from '../../utils/fileHelpers';

function encodeUtf8ToBase64(str: string, urlSafe: boolean): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = btoa(binary);
  if (!urlSafe) return base64;
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64ToUtf8(base64Input: string): string {
  let normalized = base64Input.trim().replace(/-/g, '+').replace(/_/g, '/');
  while (normalized.length % 4 !== 0) {
    normalized += '=';
  }
  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function Base64Tool() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [urlSafe, setUrlSafe] = useState(false);
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleConvert = (nextInput = input, nextMode = mode, nextUrlSafe = urlSafe) => {
    setError('');
    if (!nextInput) {
      setOutput('');
      return;
    }
    try {
      if (nextMode === 'encode') {
        setOutput(encodeUtf8ToBase64(nextInput, nextUrlSafe));
      } else {
        setOutput(decodeBase64ToUtf8(nextInput));
      }
    } catch {
      setError(
        nextMode === 'decode'
          ? 'Invalid Base64 string or corrupted UTF-8 byte sequence.'
          : 'Unable to encode the provided input.'
      );
      setOutput('');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMode('encode');
        setInput(`[File: ${file.name} (${file.size} bytes)]`);
        setOutput(reader.result);
        setError('');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-sky-50/40 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode('encode');
              handleConvert(input, 'encode', urlSafe);
            }}
            className={`rounded-md px-4 py-1.5 text-sm font-semibold transition-colors ${
              mode === 'encode'
                ? 'bg-white text-purple-700 shadow-xs dark:bg-slate-900 dark:text-purple-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
            }`}
          >
            Encode to Base64
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('decode');
              handleConvert(input, 'decode', urlSafe);
            }}
            className={`rounded-md px-4 py-1.5 text-sm font-semibold transition-colors ${
              mode === 'decode'
                ? 'bg-white text-purple-700 shadow-xs dark:bg-slate-900 dark:text-purple-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
            }`}
          >
            Decode Base64
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {mode === 'encode' && (
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={urlSafe}
                onChange={(e) => {
                  const next = e.target.checked;
                  setUrlSafe(next);
                  handleConvert(input, mode, next);
                }}
                className="h-4 w-4 rounded border-slate-300 text-purple-700 focus:ring-purple-600"
              />
              <span>URL-safe Base64</span>
            </label>
          )}

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-purple-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>File to Data URI</span>
            <input type="file" onChange={handleFileUpload} className="sr-only" />
          </label>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="base64-input"
              className="text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              {mode === 'encode' ? 'Plain Text Input' : 'Base64 Input'}
            </label>
            <button
              type="button"
              onClick={() => {
                setInput('');
                setOutput('');
                setError('');
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 dark:text-slate-400"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
          <textarea
            id="base64-input"
            rows={10}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              handleConvert(e.target.value, mode, urlSafe);
            }}
            placeholder={
              mode === 'encode'
                ? 'Type or paste UTF-8 text to encode...'
                : 'Paste Base64 string to decode...'
            }
            className="w-full rounded-xl border border-slate-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:border-purple-600 focus:ring-2 focus:ring-purple-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {mode === 'encode' ? 'Base64 Output' : 'Decoded Text Output'}
            </span>
            <div className="flex items-center gap-2">
              <CopyButton text={output} label="Copy" />
              <button
                type="button"
                disabled={!output}
                onClick={() => downloadTextFile(output, 'base64-output.txt')}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-purple-300 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download</span>
              </button>
            </div>
          </div>
          <textarea
            readOnly
            rows={10}
            value={output}
            aria-label="Base64 output"
            placeholder="Result appears instantly..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      </div>
    </div>
  );
}

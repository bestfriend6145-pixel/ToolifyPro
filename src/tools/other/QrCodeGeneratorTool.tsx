import { AlertCircle, Download } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { downloadBlob, downloadTextFile } from '../../utils/fileHelpers';

type QrPreset = 'text' | 'wifi' | 'email';

export function QrCodeGeneratorTool() {
  const [preset, setPreset] = useState<QrPreset>('text');
  const [textValue, setTextValue] = useState('https://toolifypro.vercel.app');
  const [wifiSsid, setWifiSsid] = useState('MyNetwork');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiSecurity, setWifiSecurity] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [emailAddr, setEmailAddr] = useState('hello@example.com');
  const [emailSubject, setEmailSubject] = useState('');

  const [size, setSize] = useState(320);
  const [fgColor, setFgColor] = useState('#0F172A');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [ecc, setEcc] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [dataUrl, setDataUrl] = useState('');
  const [svgString, setSvgString] = useState('');
  const [error, setError] = useState('');

  const payload =
    preset === 'text'
      ? textValue
      : preset === 'wifi'
        ? `WIFI:T:${wifiSecurity};S:${wifiSsid};P:${wifiPass};;`
        : `mailto:${emailAddr}?subject=${encodeURIComponent(emailSubject)}`;

  useEffect(() => {
    let active = true;
    const generate = async () => {
      if (!payload.trim()) {
        setDataUrl('');
        setSvgString('');
        return;
      }
      setError('');
      try {
        const [pngUrl, svg] = await Promise.all([
          QRCode.toDataURL(payload, {
            width: size,
            margin: 2,
            errorCorrectionLevel: ecc,
            color: { dark: fgColor, light: bgColor },
          }),
          QRCode.toString(payload, {
            type: 'svg',
            width: size,
            margin: 2,
            errorCorrectionLevel: ecc,
            color: { dark: fgColor, light: bgColor },
          }),
        ]);
        if (active) {
          setDataUrl(pngUrl);
          setSvgString(svg);
        }
      } catch {
        if (active) {
          setError('Content is too long or invalid for the selected QR settings.');
        }
      }
    };
    generate();
    return () => {
      active = false;
    };
  }, [payload, size, fgColor, bgColor, ecc]);

  const handleDownloadPng = async () => {
    if (!dataUrl) return;
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    downloadBlob(blob, 'toolifypro-qrcode.png');
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
      <div className="space-y-5 lg:col-span-3">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-sky-50/40 p-1.5 w-fit dark:border-slate-800 dark:bg-slate-900">
          {(['text', 'wifi', 'email'] as QrPreset[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPreset(p)}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold capitalize transition-colors ${
                preset === p
                  ? 'bg-purple-700 text-white dark:bg-purple-600'
                  : 'text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {p === 'text' ? 'URL / Text' : p === 'wifi' ? 'WiFi' : 'Email'}
            </button>
          ))}
        </div>

        {preset === 'text' && (
          <div>
            <label
              htmlFor="qr-text"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Website URL or Text Content
            </label>
            <textarea
              id="qr-text"
              rows={4}
              value={textValue}
              onChange={(e) => setTextValue(e.target.value)}
              placeholder="https://yourwebsite.com"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        )}

        {preset === 'wifi' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="wifi-ssid"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Network Name (SSID)
              </label>
              <input
                id="wifi-ssid"
                type="text"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="wifi-pass"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Password
              </label>
              <input
                id="wifi-pass"
                type="text"
                value={wifiPass}
                onChange={(e) => setWifiPass(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="wifi-sec"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Encryption
              </label>
              <select
                id="wifi-sec"
                value={wifiSecurity}
                onChange={(e) => setWifiSecurity(e.target.value as 'WPA' | 'WEP' | 'nopass')}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">No Password</option>
              </select>
            </div>
          </div>
        )}

        {preset === 'email' && (
          <div className="space-y-4">
            <div>
              <label
                htmlFor="qr-email"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Recipient Email
              </label>
              <input
                id="qr-email"
                type="email"
                value={emailAddr}
                onChange={(e) => setEmailAddr(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="qr-subject"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Email Subject
              </label>
              <input
                id="qr-subject"
                type="text"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>
        )}

        {/* Customization */}
        <div className="grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-sky-50/40 p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900/50">
          <div>
            <label htmlFor="qr-fg" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Foreground
            </label>
            <input
              id="qr-fg"
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="mt-1.5 h-9 w-full cursor-pointer rounded border border-slate-200 bg-white p-0.5"
            />
          </div>
          <div>
            <label htmlFor="qr-bg" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Background
            </label>
            <input
              id="qr-bg"
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="mt-1.5 h-9 w-full cursor-pointer rounded border border-slate-200 bg-white p-0.5"
            />
          </div>
          <div>
            <label htmlFor="qr-size" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Size (px)
            </label>
            <select
              id="qr-size"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value={256}>256 × 256</option>
              <option value={320}>320 × 320</option>
              <option value={512}>512 × 512</option>
              <option value={1024}>1024 × 1024</option>
            </select>
          </div>
          <div>
            <label htmlFor="qr-ecc" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Error Correction
            </label>
            <select
              id="qr-ecc"
              value={ecc}
              onChange={(e) => setEcc(e.target.value as 'L' | 'M' | 'Q' | 'H')}
              className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="L">Low (7%)</option>
              <option value="M">Medium (15%)</option>
              <option value="Q">Quartile (25%)</option>
              <option value="H">High (30%)</option>
            </select>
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
      </div>

      {/* Preview & Download */}
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-sky-50/40 p-6 lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
        {dataUrl ? (
          <>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-700">
              <img
                src={dataUrl}
                alt="Generated QR code"
                className="h-52 w-52 object-contain"
              />
            </div>
            <div className="mt-5 flex w-full flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-purple-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 dark:bg-purple-600"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download PNG</span>
              </button>
              <button
                type="button"
                onClick={() => downloadTextFile(svgString, 'toolifypro-qrcode.svg', 'image/svg+xml')}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-purple-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>SVG</span>
              </button>
            </div>
          </>
        ) : (
          <p className="text-center text-sm text-slate-500">
            Enter content on the left to generate your QR code.
          </p>
        )}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Copy,
  Download,
  Printer,
  Check,
  ExternalLink,
  Smartphone,
  ShieldCheck,
  MapPin,
  Phone,
  Clock,
} from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { BrandLogo } from '../../components/ui/BrandLogo';

export function AdminQrCodePage() {
  const { pharmacy, pharmacist } = usePharmacy();
  const { showToast } = useToast();

  const [targetRoute, setTargetRoute] = useState<'/' | '/inventory'>('/');
  const [customBaseUrl, setCustomBaseUrl] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrSvg, setQrSvg] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://medicare-demo.vercel.app';
  const baseUrl = customBaseUrl.trim()
    ? customBaseUrl.trim().replace(/\/+$/, '')
    : origin;
  const fullTargetUrl = `${baseUrl}${targetRoute === '/' ? '' : targetRoute}`;

  useEffect(() => {
    let active = true;
    const generate = async () => {
      try {
        const [dataUrl, svgString] = await Promise.all([
          QRCode.toDataURL(fullTargetUrl, {
            width: 1024,
            margin: 2,
            color: {
              dark: '#022C22',
              light: '#FFFFFF',
            },
            errorCorrectionLevel: 'H',
          }),
          QRCode.toString(fullTargetUrl, {
            type: 'svg',
            margin: 2,
            color: {
              dark: '#022C22',
              light: '#FFFFFF',
            },
            errorCorrectionLevel: 'H',
          }),
        ]);
        if (active) {
          setQrDataUrl(dataUrl);
          setQrSvg(svgString);
        }
      } catch {
        // Fallback silent
      }
    };
    void generate();
    return () => {
      active = false;
    };
  }, [fullTargetUrl]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(fullTargetUrl);
      setCopied(true);
      showToast({
        type: 'success',
        title: 'Public URL copied',
        description: fullTargetUrl,
      });
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast({
        type: 'info',
        title: 'URL ready',
        description: fullTargetUrl,
      });
    }
  };

  const handleDownloadPng = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `medicare-pharmacy-qr-${targetRoute === '/' ? 'home' : 'inventory'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast({
      type: 'success',
      title: 'QR Code PNG downloaded',
      description: 'High-resolution 1024×1024px file saved.',
    });
  };

  const handleDownloadSvg = () => {
    if (!qrSvg) return;
    const blob = new Blob([qrSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `medicare-pharmacy-qr-${targetRoute === '/' ? 'home' : 'inventory'}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast({
      type: 'success',
      title: 'QR Code SVG downloaded',
      description: 'Vector SVG ready for print shops.',
    });
  };

  const handlePrintPoster = () => {
    window.print();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Controls Column */}
      <div className="no-print space-y-5 lg:col-span-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="font-display text-base font-bold text-slate-900">
            QR Code Settings
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Print this QR code for your billing counter, entrance door, or medicine bags so
            patients can instantly check credentials and availability.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Scan Destination
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTargetRoute('/')}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    targetRoute === '/'
                      ? 'border-emerald-brand bg-mint-soft text-emerald-brand'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Pharmacy Home (/)
                </button>
                <button
                  type="button"
                  onClick={() => setTargetRoute('/inventory')}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    targetRoute === '/inventory'
                      ? 'border-emerald-brand bg-mint-soft text-emerald-brand'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Inventory (/inventory)
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Custom Public Domain (Optional)
              </label>
              <input
                type="url"
                value={customBaseUrl}
                onChange={(e) => setCustomBaseUrl(e.target.value)}
                placeholder={origin}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:border-emerald-brand focus:bg-white focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Leave empty to use current address ({origin}).
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] font-medium text-slate-500">Active QR Link</p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <a
                  href={fullTargetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="truncate font-mono text-xs font-semibold text-emerald-brand hover:underline"
                >
                  {fullTargetUrl}
                </a>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              </div>
            </div>

            <div className="grid gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => void handleCopyUrl()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-brand" />
                ) : (
                  <Copy className="h-4 w-4 text-emerald-brand" />
                )}
                {copied ? 'Public URL Copied!' : 'Copy Public Website URL'}
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={!qrDataUrl}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-brand px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-brand-hover disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  Download PNG
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  disabled={!qrSvg}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-mint-soft px-4 py-2.5 text-xs font-semibold text-emerald-brand transition-colors hover:bg-emerald-100 disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  Download SVG
                </button>
              </div>

              <button
                type="button"
                onClick={handlePrintPoster}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
              >
                <Printer className="h-4 w-4" />
                Print A5 Counter Poster
              </button>
            </div>
          </div>
        </div>

        {/* Print Tips */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs leading-relaxed text-slate-600 shadow-xs">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <Smartphone className="h-4 w-4 text-emerald-brand" />
            Counter Standee Tips
          </div>
          <ul className="mt-2.5 list-disc space-y-1 pl-4">
            <li>Print on A5 matte card stock or place in an acrylic tabletop standee.</li>
            <li>Use the SVG file for crisp scaling on glass doors or pharmacy boards.</li>
            <li>Test scanning with any phone camera before laminating.</li>
          </ul>
        </div>
      </div>

      {/* Realistic Printable Poster Preview */}
      <div className="flex justify-center lg:col-span-7">
        <div className="print-only-poster flex w-full max-w-[460px] flex-col items-center rounded-3xl border-2 border-emerald-brand bg-white p-8 text-center shadow-xl shadow-emerald-950/5 sm:p-10">
          {/* Header */}
          <BrandLogo
            name={pharmacy?.name ?? 'MediCare Pharmacy'}
            tagline={pharmacy?.tagline ?? 'Your Health. Our Priority.'}
          />

          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-mint-soft px-3 py-1 text-[11px] font-semibold text-emerald-brand ring-1 ring-inset ring-mint-border">
            <ShieldCheck className="h-3.5 w-3.5" />
            Licensed Pharmacy • Digital Transparency Portal
          </div>

          {/* Required Poster Headline */}
          <h3 className="mt-5 font-display text-2xl font-extrabold leading-snug text-slate-900">
            Scan to View Pharmacy Information &amp; Medicine Availability.
          </h3>

          {/* QR Frame */}
          <div className="my-6 rounded-2xl border-2 border-emerald-100 bg-white p-4 shadow-sm">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR Code linking to ${fullTargetUrl}`}
                className="h-52 w-52 object-contain sm:h-56 sm:w-56"
              />
            ) : (
              <div className="flex h-56 w-56 items-center justify-center bg-slate-50 text-xs text-slate-400">
                Generating QR...
              </div>
            )}
          </div>

          <p className="text-xs font-medium text-slate-600">
            Point your smartphone camera at the code above — no app install required.
          </p>
          <p className="mt-1 font-mono text-[11px] font-semibold text-emerald-brand break-all">
            {fullTargetUrl}
          </p>

          {/* Footer Details */}
          <div className="mt-6 w-full space-y-1.5 border-t border-slate-200 pt-5 text-left text-[11px] text-slate-600">
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-brand" />
              <span>
                {pharmacy?.addressLine1}, {pharmacy?.addressLine2}, {pharmacy?.city} –{' '}
                {pharmacy?.pincode}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-brand" />
              <span>{pharmacy?.phone}</span>
            </p>
            <p className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 shrink-0 text-emerald-brand" />
              <span>{pharmacy?.workingHoursWeekdays}</span>
            </p>
            <div className="mt-2 flex flex-wrap justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 font-mono text-[10px] text-slate-700">
              <span>DL: {pharmacy?.drugLicenceNo}</span>
              <span>R.Ph: {pharmacist?.registrationNumber}</span>
            </div>
          </div>

          <p className="mt-3 text-[9px] text-slate-400">
            Information portal only • Availability subject to in-store confirmation.
          </p>
        </div>
      </div>
    </div>
  );
}

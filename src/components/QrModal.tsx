import React, { useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { X, Smartphone, Copy, Check } from 'lucide-react';
import { useHearth } from '../store/demoSession';

function buildScannableQrMatrix(text: string): { size: number; modules: boolean[][] } {
  const qr = QRCode.create(text, { errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const modules: boolean[][] = [];
  for (let r = 0; r < size; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c++) {
      row.push(Boolean(qr.modules.get(r, c)));
    }
    modules.push(row);
  }
  return { size, modules };
}

export const QrModal: React.FC = () => {
  const { qrModalOpen, setQrModalOpen } = useHearth();
  const [copied, setCopied] = useState(false);

  const url = new URL('?demo', window.location.href).href;
  const qrData = useMemo(() => buildScannableQrMatrix(url), [url]);

  if (!qrModalOpen) return null;

  const quietZone = 4;
  const viewSize = qrData.size + quietZone * 2;

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(url); }
    catch { window.prompt('Copy this demo link', url); return; }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18231E]/55 p-4 backdrop-blur-xs no-print"
      onClick={() => setQrModalOpen(false)}
    >
      <div
        className="w-full max-w-sm rounded-3xl border border-[#E5DEC9] bg-[#FAF7F2] p-6 shadow-2xl animate-toast-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#D96B43]/15 text-[#D96B43]">
              <Smartphone className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-editorial text-lg font-bold text-[#18231E]">Try Brightmind on Phone</h3>
              <p className="text-xs text-[#5A6660]">Scan to open the guided demo</p>
            </div>
          </div>
          <button
            onClick={() => setQrModalOpen(false)}
            className="rounded-full p-1.5 text-[#5A6660] hover:bg-[#F1ECE3] hover:text-[#18231E]"
            aria-label="Close QR Modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="my-5 flex flex-col items-center rounded-2xl border border-[#E5DEC9] bg-white p-5">
          <svg
            viewBox={`0 0 ${viewSize} ${viewSize}`}
            className="h-48 w-48 text-[#18231E]"
            shapeRendering="crispEdges"
            role="img"
            aria-label={`Scannable QR Code for ${url}`}
          >
            <rect width={viewSize} height={viewSize} fill="#FFFFFF" />
            {qrData.modules.map((row, r) =>
              row.map((on, c) =>
                on ? (
                  <rect
                    key={`${r}-${c}`}
                    x={c + quietZone}
                    y={r + quietZone}
                    width={1}
                    height={1}
                    fill="#18231E"
                  />
                ) : null
              )
            )}
          </svg>
          <p className="mt-3 max-w-full truncate rounded-lg bg-[#F1ECE3] px-3 py-1 text-[11px] font-mono text-[#5A6660]">
            {url}
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#18231E] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#24342D] active:scale-[0.98]"
        >
          {copied ? <Check className="h-4 w-4 text-[#3E7C59]" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Link Copied!' : 'Copy demo link'}
        </button>
      </div>
    </div>
  );
};

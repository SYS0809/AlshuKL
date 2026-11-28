import { useEffect, useState } from 'react';
import { Check, Copy, Printer, X } from 'lucide-react';
import type { TripState } from '../types/trip';
import { buildExportSummary } from '../utils/budget';

interface ExportDossierModalProps {
  open: boolean;
  state: TripState;
  onClose: () => void;
}

export function ExportDossierModal({
  open,
  state,
  onClose,
}: ExportDossierModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const summaryText = buildExportSummary(state);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-dossier-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2
              id="export-dossier-title"
              className="font-display text-xl font-semibold text-slate-950"
            >
              AlshuKL Trip Dossier
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ready to paste into WhatsApp, email, or print for your Dec 12–20 trip.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export dossier dialog"
            className="p-2 text-slate-500 hover:text-slate-950 rounded-lg hover:bg-slate-100 min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 bg-slate-50/70">
          <pre
            data-testid="export-dossier-preview"
            className="font-mono text-xs sm:text-[13px] leading-relaxed text-slate-800 whitespace-pre-wrap break-words bg-white border border-slate-200 rounded-lg p-4 sm:p-5"
          >
            {summaryText}
          </pre>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-white flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-950 border border-slate-300 rounded-lg transition-colors min-h-[40px] cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Print View</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors min-h-[40px] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Copied Dossier</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy Summary</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white border border-[#DDDDDD] rounded-t-3xl sm:rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh] sm:max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="w-10 h-1 bg-[#DDDDDD] rounded-full mx-auto mt-2.5 sm:hidden shrink-0"
          aria-hidden="true"
        />

        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#EBEBEB] flex items-center justify-between gap-4">
          <div>
            <h2
              id="export-dossier-title"
              className="font-display text-lg sm:text-xl font-semibold text-[#222222]"
            >
              AlshuKL Trip Dossier
            </h2>
            <p className="text-xs text-[#717171] mt-0.5">
              Ready to paste into WhatsApp, email, or print for your Dec 12–20 trip.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export dossier dialog"
            className="p-2 text-[#717171] hover:text-[#222222] rounded-full hover:bg-[#F7F7F7] min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-[#F7F7F7]">
          <pre
            data-testid="export-dossier-preview"
            className="font-mono text-xs sm:text-[13px] leading-relaxed text-[#222222] whitespace-pre-wrap break-words bg-white border border-[#EBEBEB] rounded-xl p-4 sm:p-5"
          >
            {summaryText}
          </pre>
        </div>

        <div className="px-4 sm:px-6 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:py-4 border-t border-[#EBEBEB] bg-white grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-[#222222] hover:bg-[#F7F7F7] border border-[#222222] rounded-lg transition-colors min-h-[44px] cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Print View</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#FF385C] hover:bg-[#E31C5F] rounded-lg transition-colors min-h-[44px] cursor-pointer"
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

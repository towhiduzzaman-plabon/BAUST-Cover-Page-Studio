import React, { useEffect, useRef, useState } from 'react';
import { Download, Printer, X } from 'lucide-react';
import { CoverData } from '../types/cover';
import { A4CoverSheet } from './A4CoverSheet';

interface PrintPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDownloadPdf: () => void;
  data: CoverData;
}

const A4_WIDTH_PX = 793.7;
const A4_HEIGHT_PX = 1122.5;

export const PrintPreviewModal: React.FC<PrintPreviewModalProps> = ({
  isOpen,
  onClose,
  onDownloadPdf,
  data,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const updateScale = () => {
      const el = stageRef.current;
      if (!el) return;
      const availableW = Math.max(240, el.clientWidth - 32);
      setScale(Math.min(1, Number((availableW / A4_WIDTH_PX).toFixed(3))));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex flex-col p-2 sm:p-4 bg-slate-900/45 dark:bg-black/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="A4 Print Preview"
    >
      {/* Glass Modal Header */}
      <div className="glass-surface flex items-center justify-between gap-3 px-4 sm:px-5 py-3 rounded-2xl mb-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <Printer className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-zinc-100 truncate">
            Print Preview — A4 Portrait
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-colors whitespace-nowrap cursor-pointer shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Save as PDF</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-zinc-900/60 hover:bg-white dark:hover:bg-zinc-800 text-xs font-medium text-slate-700 dark:text-zinc-200 transition-colors whitespace-nowrap cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Close</span>
          </button>
        </div>
      </div>

      {/* Scrollable Scaled A4 Sheet */}
      <div
        ref={stageRef}
        className="flex-1 overflow-auto flex justify-center items-start py-2 sm:py-4"
      >
        <div
          style={{
            width: `${A4_WIDTH_PX * scale}px`,
            height: `${A4_HEIGHT_PX * scale}px`,
          }}
        >
          <div
            className="origin-top-left shadow-[0_30px_90px_rgba(0,0,0,0.45)] ring-1 ring-white/20"
            style={{
              width: `${A4_WIDTH_PX}px`,
              height: `${A4_HEIGHT_PX}px`,
              transform: `scale(${scale})`,
            }}
          >
            <A4CoverSheet data={data} />
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import { CoverData } from '../types/cover';
import { A4CoverSheet } from './A4CoverSheet';

interface CoverPreviewCanvasProps {
  data: CoverData;
}

// 210mm x 297mm at CSS 96dpi (1mm = 3.7795275591px)
const A4_WIDTH_PX = 793.7;
const A4_HEIGHT_PX = 1122.5;

export const CoverPreviewCanvas: React.FC<CoverPreviewCanvasProps> = ({ data }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoomMode, setZoomMode] = useState<'fit' | 'manual'>('fit');
  const [manualScale, setManualScale] = useState<number>(0.75);
  const [fitScale, setFitScale] = useState<number>(0.68);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const paddingX = window.innerWidth < 640 ? 24 : 48;
      const paddingY = window.innerWidth < 640 ? 24 : 48;
      const availableWidth = Math.max(240, el.clientWidth - paddingX);
      const availableHeight = Math.max(320, el.clientHeight - paddingY);
      const widthRatio = availableWidth / A4_WIDTH_PX;
      const heightRatio = availableHeight / A4_HEIGHT_PX;

      const computed =
        window.innerWidth >= 1024
          ? Math.min(widthRatio, heightRatio, 0.92)
          : Math.min(widthRatio, 0.96);
      setFitScale(Math.max(0.28, Number(computed.toFixed(3))));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    window.addEventListener('resize', updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, []);

  const activeScale = zoomMode === 'fit' ? fitScale : manualScale;
  const scaledWidth = A4_WIDTH_PX * activeScale;
  const scaledHeight = A4_HEIGHT_PX * activeScale;

  const handleZoomOut = () => {
    const base = activeScale;
    setZoomMode('manual');
    setManualScale(Math.max(0.3, Number((base - 0.1).toFixed(2))));
  };

  const handleZoomIn = () => {
    const base = activeScale;
    setZoomMode('manual');
    setManualScale(Math.min(1.25, Number((base + 0.1).toFixed(2))));
  };

  return (
    <div className="glass-surface relative flex flex-col h-full w-full rounded-2xl overflow-hidden">
      {/* Frosted Glass Preview Toolbar */}
      <div className="no-print flex items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200/70 dark:border-white/10 bg-white/40 dark:bg-white/[0.02] shrink-0">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400 min-w-0">
          <span className="font-semibold text-slate-800 dark:text-zinc-200 truncate">
            A4 Sheet Preview
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-zinc-600">
            ·
          </span>
          <span className="hidden sm:inline font-code-mono text-slate-500 dark:text-zinc-400">
            210 × 297 mm
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleZoomOut}
            className="p-1.5 rounded-lg text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-white/70 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Zoom out"
            aria-label="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <span className="font-code-mono text-xs text-slate-700 dark:text-zinc-300 w-11 text-center">
            {Math.round(activeScale * 100)}%
          </span>

          <button
            type="button"
            onClick={handleZoomIn}
            className="p-1.5 rounded-lg text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-white/70 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Zoom in"
            aria-label="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setZoomMode('fit')}
            className={`ml-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
              zoomMode === 'fit'
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-white/70 dark:hover:bg-white/10 border border-transparent'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Fit</span>
          </button>
        </div>
      </div>

      {/* Centered Paper Stage */}
      <div
        ref={containerRef}
        className="print-canvas-wrapper flex-1 overflow-auto flex items-start justify-center p-3 sm:p-6 bg-slate-200/35 dark:bg-black/20"
      >
        <div
          className="print-scale-box relative shrink-0 transition-transform duration-150 ease-out"
          style={{
            width: `${scaledWidth}px`,
            height: `${scaledHeight}px`,
          }}
        >
          <div
            className="print-unscale origin-top-left shadow-[0_24px_60px_-12px_rgba(15,23,42,0.22)] dark:shadow-[0_28px_70px_rgba(0,0,0,0.72)] ring-1 ring-slate-900/10 dark:ring-white/10 print:shadow-none print:ring-0"
            style={{
              width: `${A4_WIDTH_PX}px`,
              height: `${A4_HEIGHT_PX}px`,
              transform: `scale(${activeScale})`,
            }}
          >
            <A4CoverSheet data={data} />
          </div>
        </div>
      </div>
    </div>
  );
};

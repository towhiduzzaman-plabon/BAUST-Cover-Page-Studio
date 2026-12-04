import React, { useEffect, useRef, useState } from 'react';
import { Eye, Users, X } from 'lucide-react';
import { OnlineVisitor } from '../hooks/useLiveVisitors';

interface LiveStatsWidgetProps {
  onlineUsers: OnlineVisitor[];
  onlineCount: number;
  totalVisits: number | null;
  displayLabel: string;
  onUpdateDisplayLabel: (label: string) => void;
  currentDepartmentShort: string;
  isConnected: boolean;
}

export const LiveStatsWidget: React.FC<LiveStatsWidgetProps> = ({
  onlineUsers,
  onlineCount,
  totalVisits,
  displayLabel,
  onUpdateDisplayLabel,
  currentDepartmentShort,
  isConnected,
}) => {
  const [open, setOpen] = useState(false);
  const [draftName, setDraftName] = useState(displayLabel);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraftName(displayLabel);
  }, [displayLabel]);

  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateDisplayLabel(draftName.trim());
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-zinc-900/60 hover:bg-white dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 transition-all whitespace-nowrap cursor-pointer"
        title="View live online users and total visits"
        aria-expanded={open}
      >
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${
            isConnected ? 'bg-emerald-500' : 'bg-slate-400 dark:bg-zinc-600'
          }`}
          aria-hidden="true"
        />
        <span className="font-code-mono font-semibold text-slate-900 dark:text-zinc-100">
          {onlineCount}
        </span>
        <span className="hidden md:inline text-slate-600 dark:text-zinc-300">Online</span>
        <span className="hidden sm:inline text-slate-300 dark:text-zinc-600" aria-hidden="true">
          ·
        </span>
        <span className="hidden sm:inline font-code-mono text-slate-600 dark:text-zinc-400">
          {totalVisits !== null ? totalVisits.toLocaleString() : '—'} Visits
        </span>
      </button>

      {open && (
        <div
          className="glass-surface absolute right-0 mt-2 w-[290px] sm:w-[320px] rounded-2xl p-4 z-50 shadow-2xl"
          role="dialog"
          aria-label="Live online visitors"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200">
                Live Visitors
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg text-slate-500 dark:text-zinc-400 hover:bg-white/60 dark:hover:bg-white/10 cursor-pointer"
              aria-label="Close live visitors panel"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Summary Numbers */}
          <div className="grid grid-cols-2 gap-2.5 pb-3 border-b border-slate-200/70 dark:border-white/10">
            <div className="rounded-xl bg-white/65 dark:bg-zinc-900/55 border border-slate-200/70 dark:border-white/10 px-3 py-2">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                Online Now
              </div>
              <div className="mt-0.5 font-code-mono text-lg font-bold text-emerald-700 dark:text-emerald-400">
                {onlineCount}
              </div>
            </div>
            <div className="rounded-xl bg-white/65 dark:bg-zinc-900/55 border border-slate-200/70 dark:border-white/10 px-3 py-2">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1">
                <Eye className="w-3 h-3" />
                Total Visits
              </div>
              <div className="mt-0.5 font-code-mono text-lg font-bold text-slate-900 dark:text-zinc-100">
                {totalVisits !== null ? totalVisits.toLocaleString() : '—'}
              </div>
            </div>
          </div>

          {/* Optional Display Name for Who's Online */}
          <form onSubmit={handleSaveName} className="mt-3 pb-3 border-b border-slate-200/70 dark:border-white/10">
            <label
              htmlFor="live-display-name"
              className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400 mb-1"
            >
              Your Display Name (Optional)
            </label>
            <div className="flex items-center gap-1.5">
              <input
                id="live-display-name"
                type="text"
                maxLength={40}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder={`${currentDepartmentShort} Visitor`}
                className="flex-1 min-w-0 rounded-lg bg-white/75 dark:bg-zinc-900/65 border border-slate-200/80 dark:border-white/10 px-2.5 py-1.5 text-xs text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-[11px] font-semibold text-white transition-colors cursor-pointer shrink-0"
              >
                Set
              </button>
            </div>
          </form>

          {/* Active Online Users List */}
          <div className="mt-3">
            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2">
              Currently Active ({onlineCount})
            </div>
            <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
              {onlineUsers.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-zinc-400 py-2">
                  Connecting to live presence...
                </p>
              ) : (
                onlineUsers.map((user) => (
                  <div
                    key={user.sessionId}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/60 dark:bg-zinc-900/50 border border-slate-200/60 dark:border-white/5 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      <span className="font-medium text-slate-800 dark:text-zinc-200 truncate">
                        {user.label}
                      </span>
                      {user.isCurrentUser && (
                        <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                          (You)
                        </span>
                      )}
                    </div>
                    <span className="font-code-mono text-[10.5px] text-slate-500 dark:text-zinc-400 shrink-0">
                      {user.department}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Download,
  Eye,
  FileEdit,
  Globe,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Printer,
  Sun,
} from 'lucide-react';
import { CoverPreviewCanvas } from './components/CoverPreviewCanvas';
import { EditorPanel } from './components/EditorPanel';
import { LiveStatsWidget } from './components/LiveStatsWidget';
import { PrintPreviewModal } from './components/PrintPreviewModal';
import {
  BAUST_DEPARTMENTS,
  DEFAULT_COVER_DATA,
  INITIAL_COURSE_PRESETS,
  INITIAL_TEACHER_PRESETS,
} from './data/presets';
import { useLiveVisitors } from './hooks/useLiveVisitors';
import { CoverData, CoursePreset, TeacherPreset } from './types/cover';

type UiTheme = 'dark' | 'light';

const STORAGE_KEYS = {
  coverData: 'baust_cse_cover_data_v1',
  coursePresets: 'baust_cse_course_presets_v1',
  teacherPresets: 'baust_cse_teacher_presets_v1',
  uiTheme: 'baust_cse_ui_theme_v1',
} as const;

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [uiTheme, setUiTheme] = useState<UiTheme>(() => {
    const saved = loadFromStorage<UiTheme | null>(STORAGE_KEYS.uiTheme, null);
    if (saved === 'light' || saved === 'dark') return saved;
    return 'dark';
  });

  const [coverData, setCoverData] = useState<CoverData>(() => {
    const saved = loadFromStorage<Partial<CoverData>>(STORAGE_KEYS.coverData, {});
    return {
      ...DEFAULT_COVER_DATA,
      ...saved,
      groupMembers:
        Array.isArray(saved.groupMembers) && saved.groupMembers.length > 0
          ? saved.groupMembers
          : DEFAULT_COVER_DATA.groupMembers,
    };
  });

  const departmentShort = React.useMemo(() => {
    const matched = BAUST_DEPARTMENTS.find((d) => d.name === coverData.department);
    if (matched) return matched.short;
    const paren = coverData.department.match(/\(([^)]+)\)/);
    if (paren?.[1]) return paren[1].slice(0, 10);
    return 'BAUST';
  }, [coverData.department]);

  const {
    onlineUsers,
    onlineCount,
    totalVisits,
    displayLabel,
    updateDisplayLabel,
    isConnected,
  } = useLiveVisitors(departmentShort);

  const [coursePresets, setCoursePresets] = useState<CoursePreset[]>(() =>
    loadFromStorage<CoursePreset[]>(STORAGE_KEYS.coursePresets, INITIAL_COURSE_PRESETS),
  );

  const [teacherPresets, setTeacherPresets] = useState<TeacherPreset[]>(() =>
    loadFromStorage<TeacherPreset[]>(STORAGE_KEYS.teacherPresets, INITIAL_TEACHER_PRESETS),
  );

  const [mobileView, setMobileView] = useState<'editor' | 'preview'>('editor');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync .dark class on <html> and persist UI theme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', uiTheme === 'dark');
    try {
      localStorage.setItem(STORAGE_KEYS.uiTheme, JSON.stringify(uiTheme));
    } catch {
      // Ignore
    }
  }, [uiTheme]);

  // Persist cover fields and presets locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.coverData, JSON.stringify(coverData));
    } catch {
      // Ignore storage quota errors
    }
  }, [coverData]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.coursePresets, JSON.stringify(coursePresets));
    } catch {
      // Ignore
    }
  }, [coursePresets]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.teacherPresets, JSON.stringify(teacherPresets));
    } catch {
      // Ignore
    }
  }, [teacherPresets]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const toggleUiTheme = useCallback(() => {
    setUiTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleFieldChange = useCallback(
    <K extends keyof CoverData>(key: K, value: CoverData[K]) => {
      setCoverData((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const handleBatchChange = useCallback((patch: Partial<CoverData>) => {
    setCoverData((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetDefaults = useCallback(() => {
    setCoverData({ ...DEFAULT_COVER_DATA });
    showToast('Reset fields to default BAUST CSE profile');
  }, [showToast]);

  const handleSaveCoursePreset = useCallback(() => {
    const code = coverData.courseCode.trim();
    const title = coverData.courseTitle.trim();
    if (!code || !title) {
      showToast('Enter both Course Code and Course Title first');
      return;
    }

    setCoursePresets((prev) => {
      const existingIndex = prev.findIndex(
        (c) => c.courseCode.toLowerCase() === code.toLowerCase(),
      );
      const nextItem: CoursePreset = {
        id: existingIndex >= 0 ? prev[existingIndex].id : `course-${Date.now()}`,
        courseCode: code,
        courseTitle: title,
      };
      if (existingIndex >= 0) {
        const copy = [...prev];
        copy[existingIndex] = nextItem;
        return copy;
      }
      return [nextItem, ...prev];
    });
    showToast(`Saved ${code} to course presets`);
  }, [coverData.courseCode, coverData.courseTitle, showToast]);

  const handleDeleteCoursePreset = useCallback(
    (id: string) => {
      setCoursePresets((prev) => prev.filter((item) => item.id !== id));
      showToast('Removed course preset');
    },
    [showToast],
  );

  const handleSaveTeacherPreset = useCallback(() => {
    const name = coverData.teacherName.trim();
    const designation = coverData.teacherDesignation.trim() || 'Lecturer';
    const department =
      coverData.teacherDepartment.trim() ||
      'Department of Computer Science and Engineering (CSE)';

    if (!name) {
      showToast("Enter Teacher's Name before saving");
      return;
    }

    setTeacherPresets((prev) => {
      const existingIndex = prev.findIndex(
        (t) => t.name.toLowerCase() === name.toLowerCase(),
      );
      const nextItem: TeacherPreset = {
        id: existingIndex >= 0 ? prev[existingIndex].id : `teacher-${Date.now()}`,
        name,
        designation,
        department,
      };
      if (existingIndex >= 0) {
        const copy = [...prev];
        copy[existingIndex] = nextItem;
        return copy;
      }
      return [nextItem, ...prev];
    });
    showToast(`Saved ${name} to faculty presets`);
  }, [
    coverData.teacherName,
    coverData.teacherDesignation,
    coverData.teacherDepartment,
    showToast,
  ]);

  const handleDeleteTeacherPreset = useCallback(
    (id: string) => {
      setTeacherPresets((prev) => prev.filter((item) => item.id !== id));
      showToast('Removed faculty preset');
    },
    [showToast],
  );

  const handleDownloadPdf = useCallback(() => {
    const originalTitle = document.title;
    const safeCourse = coverData.courseCode.trim().replace(/\s+/g, '') || 'BAUST_CSE';
    const safeType = coverData.documentType.trim().replace(/\s+/g, '_') || 'LAB_REPORT';
    const safeNo = coverData.reportNo.trim().replace(/\s+/g, '') || '01';
    const safeId = coverData.studentId.trim().replace(/\s+/g, '') || 'Cover';

    document.title = `${safeCourse}_${safeType}_${safeNo}_${safeId}`;
    setPrintPreviewOpen(false);

    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => {
        document.title = originalTitle;
      }, 400);
    }, 80);
  }, [coverData.courseCode, coverData.documentType, coverData.reportNo, coverData.studentId]);

  return (
    <div className="studio-ambient-bg flex flex-col h-[100dvh] w-full overflow-hidden p-2.5 sm:p-4 gap-2.5 sm:gap-3.5 transition-colors duration-200">
      {/* Top Frosted Glass Header */}
      <header className="no-print glass-surface flex items-center justify-between gap-3 px-3.5 sm:px-5 h-14 rounded-2xl shrink-0">
        {/* Zone 1: Sidebar Collapse + Single-Line Brand Title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="hidden lg:inline-flex items-center justify-center p-2 rounded-xl text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-white/70 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title={sidebarOpen ? 'Collapse editor sidebar' : 'Expand editor sidebar'}
            aria-label={sidebarOpen ? 'Collapse editor sidebar' : 'Expand editor sidebar'}
          >
            {sidebarOpen ? (
              <PanelLeftClose className="w-4 h-4" />
            ) : (
              <PanelLeftOpen className="w-4 h-4" />
            )}
          </button>

          <span className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-zinc-100 whitespace-nowrap truncate">
            BAUST Cover Studio
          </span>
        </div>

        {/* Zone 2: Live Visitors + Theme Toggle + Print Preview + Primary PDF CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <LiveStatsWidget
            onlineUsers={onlineUsers}
            onlineCount={onlineCount}
            totalVisits={totalVisits}
            displayLabel={displayLabel}
            onUpdateDisplayLabel={updateDisplayLabel}
            currentDepartmentShort={departmentShort}
            isConnected={isConnected}
          />

          <button
            type="button"
            onClick={toggleUiTheme}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-zinc-900/60 hover:bg-white dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            title={uiTheme === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme'}
            aria-label={uiTheme === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme'}
          >
            {uiTheme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden md:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-700" />
                <span className="hidden md:inline">Dark</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setPrintPreviewOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-zinc-900/60 hover:bg-white dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500 dark:text-zinc-400" />
            <span>Print Preview</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download PDF</span>
            <span className="sm:hidden">PDF</span>
          </button>
        </div>
      </header>

      {/* Mobile & Tablet Workspace Switcher */}
      <div className="no-print flex lg:hidden items-center justify-between gap-2 glass-surface px-2.5 py-1.5 rounded-xl shrink-0">
        <div className="grid grid-cols-2 gap-1 flex-1">
          <button
            type="button"
            onClick={() => setMobileView('editor')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              mobileView === 'editor'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
            }`}
          >
            <FileEdit className="w-3.5 h-3.5" />
            <span>Edit Details</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileView('preview')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              mobileView === 'preview'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Live A4 Preview</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPrintPreviewOpen(true)}
          className="sm:hidden inline-flex items-center justify-center p-2 rounded-lg text-slate-600 dark:text-zinc-300 hover:bg-white/70 dark:hover:bg-white/10 transition-colors cursor-pointer"
          title="Print Preview"
          aria-label="Print Preview"
        >
          <Printer className="w-4 h-4" />
        </button>
      </div>

      {/* Main Split Glass Dashboard Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden gap-3.5">
        {/* Left Control Glass Sidebar */}
        <div
          className={`no-print h-full shrink-0 transition-all duration-200 ${
            mobileView === 'editor' ? 'w-full lg:w-[400px] xl:w-[430px] flex' : 'hidden'
          } ${sidebarOpen ? 'lg:flex lg:w-[400px] xl:w-[430px]' : 'lg:hidden'}`}
        >
          <EditorPanel
            data={coverData}
            onChange={handleFieldChange}
            onBatchChange={handleBatchChange}
            onResetDefaults={handleResetDefaults}
            coursePresets={coursePresets}
            teacherPresets={teacherPresets}
            onSaveCoursePreset={handleSaveCoursePreset}
            onDeleteCoursePreset={handleDeleteCoursePreset}
            onSaveTeacherPreset={handleSaveTeacherPreset}
            onDeleteTeacherPreset={handleDeleteTeacherPreset}
          />
        </div>

        {/* Right / Center Live A4 Preview Glass Stage */}
        <div
          className={`print-show flex-1 h-full min-w-0 ${
            mobileView === 'preview' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <CoverPreviewCanvas data={coverData} />
        </div>
      </div>

      {/* Frosted Glass Developer Footer */}
      <footer className="no-print glass-surface flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-4 px-4 sm:px-5 py-2.5 rounded-2xl shrink-0">
        <p className="text-xs text-slate-600 dark:text-zinc-400 text-center sm:text-left">
          Developed By{' '}
          <a
            href="https://towhiduzzaman-plabon-baust.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-300 underline-offset-4 hover:underline transition-colors"
          >
            S.Engg.Towhiduzzaman Plabon
          </a>
        </p>

        <nav
          aria-label="Developer social and portfolio links"
          className="flex items-center justify-center gap-2 shrink-0"
        >
          <a
            href="https://www.linkedin.com/in/towhiduzzaman-plabon"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-zinc-900/60 hover:bg-white dark:hover:bg-zinc-800/85 text-xs font-medium text-slate-700 dark:text-zinc-200 transition-all whitespace-nowrap shrink-0"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="w-3.5 h-3.5 fill-[#0A66C2] dark:fill-[#38BDF8] shrink-0"
            >
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
            </svg>
            <span>LinkedIn</span>
          </a>

          <a
            href="https://github.com/towhiduzzaman-plabon"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-zinc-900/60 hover:bg-white dark:hover:bg-zinc-800/85 text-xs font-medium text-slate-700 dark:text-zinc-200 transition-all whitespace-nowrap shrink-0"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="w-3.5 h-3.5 fill-slate-900 dark:fill-zinc-100 shrink-0"
            >
              <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
            </svg>
            <span>GitHub</span>
          </a>

          <a
            href="https://towhiduzzaman-plabon-baust.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/12 hover:bg-emerald-500/20 text-xs font-semibold text-emerald-700 dark:text-emerald-300 transition-all whitespace-nowrap shrink-0"
          >
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span>Portfolio</span>
          </a>
        </nav>
      </footer>

      {/* Fullscreen Print Preview Modal */}
      <PrintPreviewModal
        isOpen={printPreviewOpen}
        onClose={() => setPrintPreviewOpen(false)}
        onDownloadPdf={handleDownloadPdf}
        data={coverData}
      />

      {/* Action Feedback Glass Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="no-print glass-surface fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-800 dark:text-zinc-100"
            role="status"
            aria-live="polite"
          >
            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

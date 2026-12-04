import React, { useRef, useState } from 'react';
import {
  BookmarkPlus,
  BookOpen,
  Calendar,
  GraduationCap,
  ImagePlus,
  Palette,
  Plus,
  RotateCcw,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { BAUST_DEPARTMENTS, DESIGNATION_OPTIONS, DOCUMENT_TYPES } from '../data/presets';
import {
  CoverData,
  CoverTheme,
  CoursePreset,
  GroupMember,
  TeacherPreset,
  getTodayIsoDate,
} from '../types/cover';

interface EditorPanelProps {
  data: CoverData;
  onChange: <K extends keyof CoverData>(key: K, value: CoverData[K]) => void;
  onBatchChange: (patch: Partial<CoverData>) => void;
  onResetDefaults: () => void;
  coursePresets: CoursePreset[];
  teacherPresets: TeacherPreset[];
  onSaveCoursePreset: () => void;
  onDeleteCoursePreset: (id: string) => void;
  onSaveTeacherPreset: () => void;
  onDeleteTeacherPreset: (id: string) => void;
}

type EditorTab = 'fields' | 'presets';

const INPUT_CLASS =
  'w-full rounded-xl bg-white/75 dark:bg-zinc-900/60 border border-slate-200/80 dark:border-white/10 px-3.5 py-2.5 sm:py-2 text-base sm:text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 backdrop-blur-md focus:outline-none focus:bg-white dark:focus:bg-zinc-900/85 focus:border-emerald-500/70 focus:ring-2 focus:ring-emerald-500/20 transition-all';

const LABEL_CLASS = 'block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1.5';

export const EditorPanel: React.FC<EditorPanelProps> = ({
  data,
  onChange,
  onBatchChange,
  onResetDefaults,
  coursePresets,
  teacherPresets,
  onSaveCoursePreset,
  onDeleteCoursePreset,
  onSaveTeacherPreset,
  onDeleteTeacherPreset,
}) => {
  const [activeTab, setActiveTab] = useState<EditorTab>('fields');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange('customLogoUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const applyCoursePreset = (presetId: string) => {
    const found = coursePresets.find((c) => c.id === presetId);
    if (!found) return;
    onBatchChange({
      courseCode: found.courseCode,
      courseTitle: found.courseTitle,
      ...(found.defaultDocType ? { documentType: found.defaultDocType } : {}),
    });
  };

  const applyTeacherPreset = (presetId: string) => {
    const found = teacherPresets.find((t) => t.id === presetId);
    if (!found) return;
    onBatchChange({
      teacherName: found.name,
      teacherDesignation: found.designation,
      teacherDepartment: found.department,
    });
  };

  const handleAddMember = () => {
    if (data.groupMembers.length >= 6) return;
    const nextMember: GroupMember = {
      id: `member-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: '',
      studentId: '',
    };
    onChange('groupMembers', [...data.groupMembers, nextMember]);
  };

  const handleUpdateMember = (id: string, field: 'name' | 'studentId', value: string) => {
    onChange(
      'groupMembers',
      data.groupMembers.map((m) => (m.id === id ? { ...m, [field]: value } : m)),
    );
  };

  const handleRemoveMember = (id: string) => {
    if (data.groupMembers.length <= 1) return;
    onChange(
      'groupMembers',
      data.groupMembers.filter((m) => m.id !== id),
    );
  };

  return (
    <aside className="no-print glass-surface flex flex-col h-full w-full rounded-2xl overflow-hidden">
      {/* Segmented Workspace Switch */}
      <div className="px-4 py-3 border-b border-slate-200/60 dark:border-white/10 shrink-0">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-200/65 dark:bg-black/30 border border-white/60 dark:border-white/5">
          <button
            type="button"
            onClick={() => setActiveTab('fields')}
            className={`py-2 sm:py-1.5 px-3 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'fields'
                ? 'bg-white dark:bg-zinc-800/90 text-slate-900 dark:text-zinc-100 shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
            }`}
          >
            Cover Details
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('presets')}
            className={`py-2 sm:py-1.5 px-3 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'presets'
                ? 'bg-white dark:bg-zinc-800/90 text-slate-900 dark:text-zinc-100 shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
            }`}
          >
            Presets &amp; Style
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-5 space-y-6">
        {activeTab === 'fields' ? (
          <>
            {/* SECTION 1: DOCUMENT & COURSE */}
            <section aria-labelledby="section-course">
              <div className="flex items-center justify-between mb-3.5">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <h2
                    id="section-course"
                    className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200"
                  >
                    Course &amp; Report Details
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onSaveCoursePreset}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="Save current course to presets"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  Save Course
                </button>
              </div>

              <div className="space-y-3.5">
                {/* Department Selector (All BAUST Departments) */}
                <div>
                  <label htmlFor="department-select" className={LABEL_CLASS}>
                    Department
                  </label>
                  <select
                    id="department-select"
                    value={
                      BAUST_DEPARTMENTS.some((dept) => dept.name === data.department)
                        ? data.department
                        : 'CUSTOM'
                    }
                    onChange={(e) => {
                      if (e.target.value !== 'CUSTOM') {
                        onChange('department', e.target.value);
                      }
                    }}
                    className={INPUT_CLASS}
                  >
                    {BAUST_DEPARTMENTS.map((dept) => (
                      <option
                        key={dept.short}
                        value={dept.name}
                        className="bg-white dark:bg-zinc-900"
                      >
                        {dept.short} — {dept.name}
                      </option>
                    ))}
                    <option value="CUSTOM" className="bg-white dark:bg-zinc-900">
                      Custom Department...
                    </option>
                  </select>
                  <input
                    type="text"
                    aria-label="Custom department name"
                    value={data.department}
                    onChange={(e) => onChange('department', e.target.value)}
                    placeholder="Department of Computer Science and Engineering (CSE)"
                    className={`${INPUT_CLASS} mt-2`}
                  />
                </div>

                {/* Document Type Selector */}
                <div>
                  <label htmlFor="doc-type" className={LABEL_CLASS}>
                    Document Type
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      id="doc-type"
                      value={
                        DOCUMENT_TYPES.includes(data.documentType as (typeof DOCUMENT_TYPES)[number])
                          ? data.documentType
                          : 'CUSTOM'
                      }
                      onChange={(e) => {
                        if (e.target.value !== 'CUSTOM') {
                          onChange('documentType', e.target.value);
                        }
                      }}
                      className={INPUT_CLASS}
                    >
                      {DOCUMENT_TYPES.map((type) => (
                        <option key={type} value={type} className="bg-white dark:bg-zinc-900">
                          {type}
                        </option>
                      ))}
                      <option value="CUSTOM" className="bg-white dark:bg-zinc-900">
                        Custom Label...
                      </option>
                    </select>
                    <input
                      type="text"
                      aria-label="Custom document type label"
                      value={data.documentType}
                      onChange={(e) => onChange('documentType', e.target.value)}
                      placeholder="LAB REPORT"
                      className={`${INPUT_CLASS} uppercase font-medium`}
                    />
                  </div>
                </div>

                {/* Quick Fill Course Dropdown */}
                {coursePresets.length > 0 && (
                  <div>
                    <label htmlFor="quick-course" className={LABEL_CLASS}>
                      Quick Fill Course
                    </label>
                    <select
                      id="quick-course"
                      value=""
                      onChange={(e) => applyCoursePreset(e.target.value)}
                      className={INPUT_CLASS}
                    >
                      <option value="" disabled className="bg-white dark:bg-zinc-900">
                        Select a saved BAUST course...
                      </option>
                      {coursePresets.map((preset) => (
                        <option
                          key={preset.id}
                          value={preset.id}
                          className="bg-white dark:bg-zinc-900"
                        >
                          {preset.courseCode} — {preset.courseTitle}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-[125px_1fr] gap-2.5">
                  <div>
                    <label htmlFor="course-code" className={LABEL_CLASS}>
                      Course Code
                    </label>
                    <input
                      id="course-code"
                      type="text"
                      value={data.courseCode}
                      onChange={(e) => onChange('courseCode', e.target.value)}
                      placeholder="CSE 4104"
                      className={`${INPUT_CLASS} font-code-mono`}
                    />
                  </div>
                  <div>
                    <label htmlFor="report-no" className={LABEL_CLASS}>
                      Report No.
                    </label>
                    <input
                      id="report-no"
                      type="text"
                      value={data.reportNo}
                      onChange={(e) => onChange('reportNo', e.target.value)}
                      placeholder="01"
                      className={`${INPUT_CLASS} font-code-mono`}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="course-title" className={LABEL_CLASS}>
                    Course Title
                  </label>
                  <input
                    id="course-title"
                    type="text"
                    value={data.courseTitle}
                    onChange={(e) => onChange('courseTitle', e.target.value)}
                    placeholder="Digital Image Processing Sessional"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="report-title" className={LABEL_CLASS}>
                    Report Title
                  </label>
                  <textarea
                    id="report-title"
                    rows={2}
                    value={data.reportTitle}
                    onChange={(e) => onChange('reportTitle', e.target.value)}
                    placeholder="Implementation of..."
                    className={`${INPUT_CLASS} resize-none leading-snug`}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="remarks-box"
                      className="text-xs font-medium text-slate-600 dark:text-zinc-400"
                    >
                      Comment / Remarks
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-zinc-400 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={data.showRemarksBox}
                        onChange={(e) => onChange('showRemarksBox', e.target.checked)}
                        className="rounded border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-emerald-600 focus:ring-emerald-500/40"
                      />
                      Show box on cover
                    </label>
                  </div>
                  <textarea
                    id="remarks-box"
                    rows={2}
                    value={data.remarks}
                    onChange={(e) => onChange('remarks', e.target.value)}
                    disabled={!data.showRemarksBox}
                    placeholder="Leave blank to print ruled lines for faculty evaluation..."
                    className={`${INPUT_CLASS} resize-none leading-snug disabled:opacity-45`}
                  />
                </div>
              </div>
            </section>

            <hr className="border-slate-200/70 dark:border-white/10" />

            {/* SECTION 2: SUBMITTED BY */}
            <section aria-labelledby="section-student">
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <h2
                    id="section-student"
                    className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200"
                  >
                    Submitted By
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-slate-200/65 dark:bg-black/30 border border-white/60 dark:border-white/5">
                  <button
                    type="button"
                    onClick={() => onChange('submissionMode', 'individual')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                      data.submissionMode === 'individual'
                        ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 shadow-sm'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    Individual
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange('submissionMode', 'group')}
                    className={`inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                      data.submissionMode === 'group'
                        ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 shadow-sm'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    <Users className="w-3 h-3" />
                    Group
                  </button>
                </div>
              </div>

              <div className="space-y-3.5">
                {data.submissionMode === 'individual' ? (
                  <>
                    <div>
                      <label htmlFor="student-name" className={LABEL_CLASS}>
                        Student Name
                      </label>
                      <input
                        id="student-name"
                        type="text"
                        value={data.studentName}
                        onChange={(e) => onChange('studentName', e.target.value)}
                        placeholder="Towhiduzzaman Plabon"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label htmlFor="student-id" className={LABEL_CLASS}>
                          Student ID
                        </label>
                        <input
                          id="student-id"
                          type="text"
                          value={data.studentId}
                          onChange={(e) => onChange('studentId', e.target.value)}
                          placeholder="220101018"
                          className={`${INPUT_CLASS} font-code-mono`}
                        />
                      </div>
                      <div>
                        <label htmlFor="student-section" className={LABEL_CLASS}>
                          Section (Optional)
                        </label>
                        <input
                          id="student-section"
                          type="text"
                          value={data.section}
                          onChange={(e) => onChange('section', e.target.value)}
                          placeholder="e.g., Sec A"
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label htmlFor="group-name" className={LABEL_CLASS}>
                          Group Name / No. (Optional)
                        </label>
                        <input
                          id="group-name"
                          type="text"
                          value={data.groupName}
                          onChange={(e) => onChange('groupName', e.target.value)}
                          placeholder="e.g., Group 02"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="student-section" className={LABEL_CLASS}>
                          Section (Optional)
                        </label>
                        <input
                          id="student-section"
                          type="text"
                          value={data.section}
                          onChange={(e) => onChange('section', e.target.value)}
                          placeholder="e.g., Sec A"
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-slate-600 dark:text-zinc-400">
                          Group Members ({data.groupMembers.length}/6)
                        </span>
                        <button
                          type="button"
                          onClick={handleAddMember}
                          disabled={data.groupMembers.length >= 6}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add Member
                        </button>
                      </div>

                      <div className="space-y-2">
                        {data.groupMembers.map((member, index) => (
                          <div
                            key={member.id}
                            className="p-2.5 rounded-xl bg-white/55 dark:bg-zinc-900/45 border border-slate-200/80 dark:border-white/10 space-y-2"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                                Member {index + 1}
                              </span>
                              {data.groupMembers.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMember(member.id)}
                                  className="p-1 rounded text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                                  aria-label={`Remove member ${index + 1}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-[1fr_115px] gap-2">
                              <input
                                type="text"
                                value={member.name}
                                onChange={(e) =>
                                  handleUpdateMember(member.id, 'name', e.target.value)
                                }
                                placeholder={`Student ${index + 1} Name`}
                                aria-label={`Member ${index + 1} Name`}
                                className={INPUT_CLASS}
                              />
                              <input
                                type="text"
                                value={member.studentId}
                                onChange={(e) =>
                                  handleUpdateMember(member.id, 'studentId', e.target.value)
                                }
                                placeholder="Student ID"
                                aria-label={`Member ${index + 1} Student ID`}
                                className={`${INPUT_CLASS} font-code-mono`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="student-level" className={LABEL_CLASS}>
                      Level
                    </label>
                    <select
                      id="student-level"
                      value={data.level}
                      onChange={(e) => onChange('level', e.target.value)}
                      className={INPUT_CLASS}
                    >
                      <option value="1" className="bg-white dark:bg-zinc-900">
                        Level 1
                      </option>
                      <option value="2" className="bg-white dark:bg-zinc-900">
                        Level 2
                      </option>
                      <option value="3" className="bg-white dark:bg-zinc-900">
                        Level 3
                      </option>
                      <option value="4" className="bg-white dark:bg-zinc-900">
                        Level 4
                      </option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="student-term" className={LABEL_CLASS}>
                      Term
                    </label>
                    <select
                      id="student-term"
                      value={data.term}
                      onChange={(e) => onChange('term', e.target.value)}
                      className={INPUT_CLASS}
                    >
                      <option value="I" className="bg-white dark:bg-zinc-900">
                        Term I
                      </option>
                      <option value="II" className="bg-white dark:bg-zinc-900">
                        Term II
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="submission-date"
                      className="text-xs font-medium text-slate-600 dark:text-zinc-400"
                    >
                      Submission Date
                    </label>
                    <button
                      type="button"
                      onClick={() => onChange('submissionDate', getTodayIsoDate())}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-300 transition-colors cursor-pointer"
                    >
                      <Calendar className="w-3 h-3" />
                      Today
                    </button>
                  </div>
                  <input
                    id="submission-date"
                    type="date"
                    value={data.submissionDate}
                    onChange={(e) => onChange('submissionDate', e.target.value)}
                    className={`${INPUT_CLASS} font-code-mono`}
                  />
                </div>
              </div>
            </section>

            <hr className="border-slate-200/70 dark:border-white/10" />

            {/* SECTION 3: SUBMITTED TO */}
            <section aria-labelledby="section-teacher">
              <div className="flex items-center justify-between mb-3.5">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <h2
                    id="section-teacher"
                    className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200"
                  >
                    Submitted To
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onSaveTeacherPreset}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="Save current teacher to presets"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  Save Teacher
                </button>
              </div>

              <div className="space-y-3.5">
                {teacherPresets.length > 0 && (
                  <div>
                    <label htmlFor="quick-teacher" className={LABEL_CLASS}>
                      Quick Fill Faculty
                    </label>
                    <select
                      id="quick-teacher"
                      value=""
                      onChange={(e) => applyTeacherPreset(e.target.value)}
                      className={INPUT_CLASS}
                    >
                      <option value="" disabled className="bg-white dark:bg-zinc-900">
                        Select a saved faculty member...
                      </option>
                      {teacherPresets.map((teacher) => (
                        <option
                          key={teacher.id}
                          value={teacher.id}
                          className="bg-white dark:bg-zinc-900"
                        >
                          {teacher.name} ({teacher.designation})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label htmlFor="teacher-name" className={LABEL_CLASS}>
                    Teacher&apos;s Name
                  </label>
                  <input
                    id="teacher-name"
                    type="text"
                    value={data.teacherName}
                    onChange={(e) => onChange('teacherName', e.target.value)}
                    placeholder="e.g., Towhiduzzaman Plabon"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="teacher-designation" className={LABEL_CLASS}>
                    Designation
                  </label>
                  <input
                    id="teacher-designation"
                    type="text"
                    list="designation-suggestions"
                    value={data.teacherDesignation}
                    onChange={(e) => onChange('teacherDesignation', e.target.value)}
                    placeholder="Lecturer / Assistant Professor / Professor"
                    className={INPUT_CLASS}
                  />
                  <datalist id="designation-suggestions">
                    {DESIGNATION_OPTIONS.map((option) => (
                      <option key={option} value={option} />
                    ))}
                  </datalist>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {['Lecturer', 'Assistant Professor', 'Professor'].map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => onChange('teacherDesignation', role)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                          data.teacherDesignation === role
                            ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-700 dark:text-emerald-300'
                            : 'bg-white/60 dark:bg-zinc-900/50 border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="teacher-dept" className={LABEL_CLASS}>
                    Department
                  </label>
                  <input
                    id="teacher-dept"
                    type="text"
                    value={data.teacherDepartment}
                    onChange={(e) => onChange('teacherDepartment', e.target.value)}
                    placeholder="Department of Computer Science and Engineering (CSE)"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </section>
          </>
        ) : (
          <>
            {/* APPEARANCE & EMBLEM TAB */}
            <section aria-labelledby="section-appearance">
              <div className="flex items-center gap-2 mb-3.5">
                <Palette className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h2
                  id="section-appearance"
                  className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200"
                >
                  Cover Sheet Style
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {(
                  [
                    {
                      id: 'baust-classic',
                      title: 'BAUST Classic Emerald',
                      desc: 'Official BAUST emerald headings & badge on pure white A4',
                      swatch: 'bg-[#0B3D2E] border-[#9F7A22]',
                    },
                    {
                      id: 'academic-navy',
                      title: 'Academic Navy',
                      desc: 'Formal navy blue headings & badge on pure white A4',
                      swatch: 'bg-[#102A43] border-[#7C6223]',
                    },
                    {
                      id: 'monochrome',
                      title: 'Monochrome Print',
                      desc: 'Pure black & grayscale optimized for laser printing',
                      swatch: 'bg-zinc-900 border-zinc-400',
                    },
                  ] as const
                ).map((themeOption) => {
                  const selected = data.coverTheme === themeOption.id;
                  return (
                    <button
                      key={themeOption.id}
                      type="button"
                      onClick={() => onChange('coverTheme', themeOption.id as CoverTheme)}
                      className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-emerald-500/12 border-emerald-500/50 text-slate-900 dark:text-zinc-100 shadow-sm'
                          : 'bg-white/60 dark:bg-zinc-900/50 border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-white/20'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-md border-2 shrink-0 ${themeOption.swatch}`}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold">{themeOption.title}</div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                          {themeOption.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Custom University Logo Upload */}
              <div className="mt-4 pt-4 border-t border-slate-200/70 dark:border-white/10">
                <span className={LABEL_CLASS}>University Emblem / Logo</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/75 dark:bg-zinc-900/60 border border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 text-xs font-medium text-slate-800 dark:text-zinc-200 transition-colors cursor-pointer"
                  >
                    <ImagePlus className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    {data.customLogoUrl ? 'Replace Custom Logo' : 'Upload Another Logo'}
                  </button>
                  {data.customLogoUrl && (
                    <button
                      type="button"
                      onClick={() => onChange('customLogoUrl', null)}
                      className="p-2.5 rounded-xl bg-white/75 dark:bg-zinc-900/60 border border-slate-200/80 dark:border-white/10 hover:border-rose-500/50 text-slate-500 dark:text-zinc-400 hover:text-rose-500 transition-colors cursor-pointer"
                      title="Revert to official BAUST logo"
                      aria-label="Revert to official BAUST logo"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <p className="mt-2 text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed">
                  Official BAUST emblem is active by default. Optionally upload a different PNG/SVG
                  file.
                </p>
              </div>
            </section>

            <hr className="border-slate-200/70 dark:border-white/10" />

            {/* SAVED COURSE PRESETS */}
            <section aria-labelledby="section-saved-courses">
              <div className="flex items-center justify-between mb-3">
                <h2
                  id="section-saved-courses"
                  className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200"
                >
                  Saved Courses ({coursePresets.length})
                </h2>
                <button
                  type="button"
                  onClick={onSaveCoursePreset}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 cursor-pointer"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  Save Current
                </button>
              </div>

              {coursePresets.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-zinc-500 py-2">
                  No saved courses yet. Fill a course code &amp; title and save it for quick reuse.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {coursePresets.map((preset) => (
                    <div
                      key={preset.id}
                      className="group flex items-center justify-between gap-2 rounded-xl bg-white/65 dark:bg-zinc-900/55 border border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 px-3 py-2 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          applyCoursePreset(preset.id);
                          setActiveTab('fields');
                        }}
                        className="flex-1 text-left min-w-0 cursor-pointer"
                      >
                        <div className="font-code-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          {preset.courseCode}
                        </div>
                        <div className="text-xs text-slate-700 dark:text-zinc-300 truncate">
                          {preset.courseTitle}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCoursePreset(preset.id)}
                        className="p-1.5 rounded-lg text-slate-400 dark:text-zinc-500 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="Delete preset"
                        aria-label={`Delete ${preset.courseCode}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <hr className="border-slate-200/70 dark:border-white/10" />

            {/* SAVED TEACHER PRESETS */}
            <section aria-labelledby="section-saved-teachers">
              <div className="flex items-center justify-between mb-3">
                <h2
                  id="section-saved-teachers"
                  className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200"
                >
                  Saved Faculty ({teacherPresets.length})
                </h2>
                <button
                  type="button"
                  onClick={onSaveTeacherPreset}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 cursor-pointer"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  Save Current
                </button>
              </div>

              {teacherPresets.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-zinc-500 py-2">
                  No saved faculty yet. Enter a teacher&apos;s name &amp; designation and save for
                  1-click fill.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {teacherPresets.map((teacher) => (
                    <div
                      key={teacher.id}
                      className="group flex items-center justify-between gap-2 rounded-xl bg-white/65 dark:bg-zinc-900/55 border border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 px-3 py-2 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          applyTeacherPreset(teacher.id);
                          setActiveTab('fields');
                        }}
                        className="flex-1 text-left min-w-0 cursor-pointer"
                      >
                        <div className="text-xs font-semibold text-slate-800 dark:text-zinc-200 truncate">
                          {teacher.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                          {teacher.designation}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTeacherPreset(teacher.id)}
                        className="p-1.5 rounded-lg text-slate-400 dark:text-zinc-500 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="Delete preset"
                        aria-label={`Delete ${teacher.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <hr className="border-slate-200/70 dark:border-white/10" />

            {/* RESET */}
            <div className="pb-4">
              <button
                type="button"
                onClick={onResetDefaults}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-zinc-900/55 hover:bg-white dark:hover:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-300 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Fields to Default Profile
              </button>
            </div>
          </>
        )}
      </div>
    </aside>
  );
};

export type DocumentType =
  | 'LAB REPORT'
  | 'ASSIGNMENT'
  | 'PROJECT REPORT'
  | 'TERM PAPER'
  | 'LAB MANUAL';

export type CoverTheme = 'baust-classic' | 'academic-navy' | 'monochrome';

export type SubmissionMode = 'individual' | 'group';

export interface GroupMember {
  id: string;
  name: string;
  studentId: string;
}

export interface CoverData {
  department: string;
  documentType: DocumentType | string;
  courseCode: string;
  courseTitle: string;
  reportNo: string;
  reportTitle: string;
  remarks: string;
  showRemarksBox: boolean;
  submissionMode: SubmissionMode;
  groupName: string;
  groupMembers: GroupMember[];
  studentName: string;
  studentId: string;
  level: string;
  term: string;
  section: string;
  submissionDate: string; // YYYY-MM-DD
  teacherName: string;
  teacherDesignation: string;
  teacherDepartment: string;
  customLogoUrl: string | null;
  coverTheme: CoverTheme;
}

export interface CoursePreset {
  id: string;
  courseCode: string;
  courseTitle: string;
  defaultDocType?: DocumentType;
}

export interface TeacherPreset {
  id: string;
  name: string;
  designation: string;
  department: string;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatAcademicDate(isoDate: string): string {
  if (!isoDate) return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIndex = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  if (Number.isNaN(year) || monthIndex < 0 || monthIndex > 11 || Number.isNaN(day)) {
    return isoDate;
  }
  return `${String(day).padStart(2, '0')} ${months[monthIndex]} ${year}`;
}

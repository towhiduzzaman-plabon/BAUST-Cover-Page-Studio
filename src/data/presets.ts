import { CoverData, CoursePreset, TeacherPreset, getTodayIsoDate } from '../types/cover';

export const BAUST_DEPARTMENTS = [
  { short: 'CSE', name: 'Department of Computer Science and Engineering (CSE)' },
  { short: 'EEE', name: 'Department of Electrical and Electronic Engineering (EEE)' },
  { short: 'ME', name: 'Department of Mechanical Engineering (ME)' },
  { short: 'IPE', name: 'Department of Industrial and Production Engineering (IPE)' },
  { short: 'CE', name: 'Department of Civil Engineering (CE)' },
  { short: 'ICT', name: 'Department of Information and Communication Technology (ICT)' },
  { short: 'DBA', name: 'Department of Business Administration (DBA)' },
  { short: 'AIS', name: 'Department of Accounting and Information Systems (AIS)' },
  { short: 'ENG', name: 'Department of English' },
  { short: 'A&S', name: 'Department of Arts and Sciences (A&S)' },
] as const;

export const DOCUMENT_TYPES = [
  'LAB REPORT',
  'ASSIGNMENT',
  'PROJECT REPORT',
  'TERM PAPER',
  'LAB MANUAL',
] as const;

export const DESIGNATION_OPTIONS = [
  'Lecturer',
  'Senior Lecturer',
  'Assistant Professor',
  'Associate Professor',
  'Professor',
  'Adjunct Faculty',
] as const;

export const DEFAULT_COVER_DATA: CoverData = {
  department: 'Department of Computer Science and Engineering (CSE)',
  documentType: 'LAB REPORT',
  courseCode: 'CSE 4104',
  courseTitle: 'Digital Image Processing Sessional',
  reportNo: '01',
  reportTitle: 'Spatial Domain Image Enhancement and Histogram Equalization',
  remarks: '',
  showRemarksBox: true,
  submissionMode: 'individual',
  groupName: '',
  groupMembers: [
    { id: 'member-1', name: 'Towhiduzzaman Plabon', studentId: '220101018' },
    { id: 'member-2', name: '', studentId: '' },
  ],
  studentName: 'Towhiduzzaman Plabon',
  studentId: '220101018',
  level: '4',
  term: 'I',
  section: '',
  submissionDate: getTodayIsoDate(),
  teacherName: '',
  teacherDesignation: 'Lecturer',
  teacherDepartment: 'Department of Computer Science and Engineering (CSE)',
  customLogoUrl: null,
  coverTheme: 'baust-classic',
};

export const INITIAL_COURSE_PRESETS: CoursePreset[] = [
  {
    id: 'cse-4104',
    courseCode: 'CSE 4104',
    courseTitle: 'Digital Image Processing Sessional',
    defaultDocType: 'LAB REPORT',
  },
  {
    id: 'cse-4102',
    courseCode: 'CSE 4102',
    courseTitle: 'Compiler Design Sessional',
    defaultDocType: 'LAB REPORT',
  },
  {
    id: 'cse-4106',
    courseCode: 'CSE 4106',
    courseTitle: 'Artificial Intelligence Sessional',
    defaultDocType: 'LAB REPORT',
  },
  {
    id: 'cse-4108',
    courseCode: 'CSE 4108',
    courseTitle: 'Computer Graphics Sessional',
    defaultDocType: 'LAB REPORT',
  },
  {
    id: 'cse-4101',
    courseCode: 'CSE 4101',
    courseTitle: 'Compiler Design',
    defaultDocType: 'ASSIGNMENT',
  },
  {
    id: 'cse-4000',
    courseCode: 'CSE 4000',
    courseTitle: 'Project and Thesis I',
    defaultDocType: 'PROJECT REPORT',
  },
];

export const INITIAL_TEACHER_PRESETS: TeacherPreset[] = [
  {
    id: 'faculty-1',
    name: 'Md. Rakibul Hasan',
    designation: 'Assistant Professor',
    department: 'Department of Computer Science and Engineering (CSE)',
  },
  {
    id: 'faculty-2',
    name: 'Mst. Jannatul Ferdous',
    designation: 'Lecturer',
    department: 'Department of Computer Science and Engineering (CSE)',
  },
  {
    id: 'faculty-3',
    name: 'Dr. Md. Ashraful Islam',
    designation: 'Professor',
    department: 'Department of Computer Science and Engineering (CSE)',
  },
];

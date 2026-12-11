export type SemesterWeights = Record<string, number>;

export interface Probidhan {
  id: string;
  name: string;
  isActive: boolean;
  version: number;
  semesterWeights: SemesterWeights;
  createdAt: string;
  updatedAt: string;
}

export interface ProbidhanRef {
  id: string;
  name: string;
  version: number;
}

export interface ProbidhanListResponse {
  message: string;
  probidhans: Probidhan[];
}

export interface ProbidhanSyncResponse {
  upToDate: boolean;
  latestVersion?: number;
  probidhans?: Probidhan[];
}

export interface CgpaBreakdownItem {
  semester: number;
  gpa: number;
  weight: number;
  weightedPoints: number;
  isReferred: boolean;
  isSimulated: boolean;
}

export interface CgpaAnalytics {
  totalCompletedSemesters: number;
  trend: "improving" | "declining" | "stable" | string;
  gpaChangeFromPrevious: number | null;
  highestSemester: { semester: number; gpa: number } | null;
  lowestSemester: { semester: number; gpa: number } | null;
  referredSummary: {
    hasReferred: boolean;
    totalReferred: number;
    referredSemesters: number[];
  };
}

export interface CgpaCalculationResult {
  probidhan: ProbidhanRef;
  actualCgpa: number;
  projectedCgpa: number;
  projected8thGpaUsed: number;
  is8thSemesterSimulated: boolean;
  totalSubmittedWeight: number;
  totalProjectedWeight: number;
  breakdown: CgpaBreakdownItem[];
  analytics: CgpaAnalytics;
}

export interface CalculateCgpaPayload {
  probidhanId: string;
  semesters: Array<{
    semester: number;
    gpa: number;
    isReferred?: boolean;
  }>;
  simulated8thGpa?: number;
}

export interface StudentSemesterGpaRecord {
  id: string;
  studentId: string;
  departmentId: string;
  probidhanId: string;
  semester: number;
  gpa: number;
  isReferred: boolean;
}

export interface StudentPerformanceStudentInfo {
  id: string;
  name: string;
  rollNo: string;
  registrationNo: string;
  department: string;
  departmentId?: string;
  semester: number;
}

export interface StudentPerformanceResponse extends CgpaCalculationResult {
  message: string;
  student: StudentPerformanceStudentInfo;
  results: StudentSemesterGpaRecord[];
}

export interface SelectStudentProbidhanPayload {
  probidhanId: string;
  simulated8thGpa?: number;
}

export interface SelectStudentProbidhanResponse extends CgpaCalculationResult {
  message: string;
}

export interface UpsertStudentSemesterGpaPayload {
  departmentId: string;
  probidhanId?: string;
  semester: number;
  gpa: number;
  isReferred?: boolean;
}

export interface UpsertStudentSemesterGpaResponse extends CgpaCalculationResult {
  message: string;
  result: StudentSemesterGpaRecord;
}

export interface DeleteStudentSemesterGpaResponse {
  message: string;
  semester: number;
}

export interface CreateProbidhanPayload {
  name: string;
  isActive: boolean;
  semesterWeights: SemesterWeights;
}

export interface UpdateProbidhanPayload {
  name?: string;
  isActive?: boolean;
  semesterWeights?: SemesterWeights;
}

export interface AdminProbidhanMutationResponse {
  message: string;
  probidhan: Probidhan;
}

export interface CgpaLookupSemesterItem {
  semester: number;
  gpa: number;
  isReferred: boolean;
}

export interface CgpaLookupResponse {
  message: string;
  rollNo: string;
  studentName: string;
  department: string;
  probidhan: {
    id: string;
    name: string;
  } | null;
  semesters: CgpaLookupSemesterItem[];
}

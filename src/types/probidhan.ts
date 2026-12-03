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

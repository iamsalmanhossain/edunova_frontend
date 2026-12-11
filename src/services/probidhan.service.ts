import { apiClient } from "./api-client";
import {
  AdminProbidhanMutationResponse,
  CalculateCgpaPayload,
  CgpaCalculationResult,
  CgpaLookupResponse,
  CreateProbidhanPayload,
  DeleteStudentSemesterGpaResponse,
  Probidhan,
  ProbidhanListResponse,
  ProbidhanSyncResponse,
  SelectStudentProbidhanPayload,
  SelectStudentProbidhanResponse,
  StudentPerformanceResponse,
  UpdateProbidhanPayload,
  UpsertStudentSemesterGpaPayload,
  UpsertStudentSemesterGpaResponse,
} from "@/types/probidhan";

const PROBIDHAN_CACHE_KEY = "edunova_probidhans_cache_v1";

interface CachedProbidhanStore {
  version: number;
  probidhans: Probidhan[];
}

function readCachedProbidhans(): CachedProbidhanStore | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PROBIDHAN_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedProbidhanStore;
    if (typeof parsed?.version === "number" && Array.isArray(parsed?.probidhans)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeCachedProbidhans(probidhans: Probidhan[], explicitVersion?: number): void {
  if (typeof window === "undefined") return;
  try {
    const maxVersion =
      explicitVersion ??
      probidhans.reduce((max, item) => Math.max(max, item.version || 1), 0);
    const payload: CachedProbidhanStore = {
      version: maxVersion,
      probidhans,
    };
    localStorage.setItem(PROBIDHAN_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export const probidhanService = {
  // =========================================================================
  // 1. Public & Stateless Calculator APIs
  // =========================================================================

  /**
   * Fetch all active Probidhans (Public)
   */
  async getActiveProbidhans(): Promise<ProbidhanListResponse> {
    const res = await apiClient.get<ProbidhanListResponse>("/probidhan", {
      skipAuth: true,
    });
    const data = res.data || { message: "Active Probidhans retrieved", probidhans: [] };
    if (Array.isArray(data.probidhans)) {
      writeCachedProbidhans(data.probidhans);
    }
    return data;
  },

  /**
   * Check whether localStorage Probidhan cache is up to date (Public)
   */
  async syncProbidhans(clientVersion: number): Promise<ProbidhanSyncResponse> {
    const res = await apiClient.get<ProbidhanSyncResponse>(
      `/probidhan/sync?version=${encodeURIComponent(clientVersion)}`,
      { skipAuth: true }
    );
    return res.data || { upToDate: false };
  },

  /**
   * Returns active Probidhans using localStorage cache + /probidhan/sync check
   */
  async getActiveProbidhansWithSync(): Promise<Probidhan[]> {
    const cached = readCachedProbidhans();
    if (cached && cached.probidhans.length > 0) {
      try {
        const sync = await this.syncProbidhans(cached.version);
        if (sync.upToDate) {
          return cached.probidhans;
        }
        if (Array.isArray(sync.probidhans) && sync.probidhans.length > 0) {
          writeCachedProbidhans(sync.probidhans, sync.latestVersion);
          return sync.probidhans;
        }
      } catch {
        // Fall through to full fetch
      }
    }

    const fresh = await this.getActiveProbidhans();
    return fresh.probidhans || [];
  },

  /**
   * Standalone stateless CGPA calculator (Public)
   */
  async calculateStatelessCgpa(
    payload: CalculateCgpaPayload
  ): Promise<CgpaCalculationResult> {
    const res = await apiClient.post<CgpaCalculationResult>("/cgpa/calculate", payload, {
      skipAuth: true,
    });
    if (!res.data) {
      throw new Error("Failed to calculate CGPA");
    }
    return res.data;
  },

  /**
   * Public roll-based semester GPA lookup for Quick CGPA Calculator
   */
  async lookupResultsByRoll(
    rollNo: string,
    probidhanId?: string
  ): Promise<CgpaLookupResponse> {
    const query = new URLSearchParams();
    query.set("rollNo", rollNo.trim());
    if (probidhanId) {
      query.set("probidhanId", probidhanId);
    }
    const res = await apiClient.get<CgpaLookupResponse>(
      `/cgpa/lookup?${query.toString()}`,
      { skipAuth: true }
    );
    if (!res.data) {
      throw new Error("Failed to lookup student results");
    }
    return res.data;
  },

  // =========================================================================
  // 2. Student Dashboard Probidhan & Performance APIs
  // =========================================================================

  /**
   * Get student's CGPA performance overview, optional 8th-semester simulation & Probidhan preview
   */
  async getStudentPerformance(params?: {
    simulated8thGpa?: number;
    probidhanId?: string;
  }): Promise<StudentPerformanceResponse> {
    const query = new URLSearchParams();
    if (params?.simulated8thGpa !== undefined && !Number.isNaN(params.simulated8thGpa)) {
      query.append("simulated8thGpa", String(params.simulated8thGpa));
    }
    if (params?.probidhanId) {
      query.append("probidhanId", params.probidhanId);
    }
    const qs = query.toString() ? `?${query.toString()}` : "";
    const res = await apiClient.get<StudentPerformanceResponse>(
      `/dashboard/student/results/performance${qs}`
    );
    if (!res.data) {
      throw new Error("Failed to load student CGPA performance");
    }
    return res.data;
  },

  /**
   * Persist student's selected active Probidhan
   */
  async selectStudentProbidhan(
    payload: SelectStudentProbidhanPayload
  ): Promise<SelectStudentProbidhanResponse> {
    const res = await apiClient.patch<SelectStudentProbidhanResponse>(
      "/dashboard/student/results/probidhan",
      payload
    );
    if (!res.data) {
      throw new Error("Failed to update Probidhan");
    }
    return res.data;
  },

  /**
   * Upsert a semester GPA (1-8)
   */
  async upsertStudentSemesterGpa(
    payload: UpsertStudentSemesterGpaPayload
  ): Promise<UpsertStudentSemesterGpaResponse> {
    const res = await apiClient.post<UpsertStudentSemesterGpaResponse>(
      "/dashboard/student/results",
      payload
    );
    if (!res.data) {
      throw new Error("Failed to save semester GPA");
    }
    return res.data;
  },

  /**
   * Remove/reset a semester GPA (1-8)
   */
  async deleteStudentSemesterGpa(
    semester: number
  ): Promise<DeleteStudentSemesterGpaResponse> {
    const res = await apiClient.delete<DeleteStudentSemesterGpaResponse>(
      `/dashboard/student/results/${semester}`
    );
    return res.data || { message: `Semester ${semester} GPA removed`, semester };
  },

  // =========================================================================
  // 3. Admin Dashboard Probidhan Management APIs
  // =========================================================================

  /**
   * Retrieve all Probidhans (active & inactive) for Admin
   */
  async adminGetAllProbidhans(): Promise<ProbidhanListResponse> {
    const res = await apiClient.get<ProbidhanListResponse>("/dashboard/admin/probidhan");
    return res.data || { message: "Probidhans retrieved", probidhans: [] };
  },

  /**
   * Create a new Probidhan
   */
  async adminCreateProbidhan(
    payload: CreateProbidhanPayload
  ): Promise<AdminProbidhanMutationResponse> {
    const res = await apiClient.post<AdminProbidhanMutationResponse>(
      "/dashboard/admin/probidhan",
      payload
    );
    if (!res.data) {
      throw new Error("Failed to create Probidhan");
    }
    return res.data;
  },

  /**
   * Update Probidhan weights or active status (auto-increments version)
   */
  async adminUpdateProbidhan(
    id: string,
    payload: UpdateProbidhanPayload
  ): Promise<AdminProbidhanMutationResponse> {
    const res = await apiClient.patch<AdminProbidhanMutationResponse>(
      `/dashboard/admin/probidhan/${id}`,
      payload
    );
    if (!res.data) {
      throw new Error("Failed to update Probidhan");
    }
    return res.data;
  },

  /**
   * Soft-delete / deactivate a Probidhan
   */
  async adminDeleteProbidhan(id: string): Promise<AdminProbidhanMutationResponse> {
    const res = await apiClient.delete<AdminProbidhanMutationResponse>(
      `/dashboard/admin/probidhan/${id}`
    );
    if (!res.data) {
      throw new Error("Failed to deactivate Probidhan");
    }
    return res.data;
  },
};

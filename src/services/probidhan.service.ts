import { apiClient } from "./api-client";
import {
  AdminProbidhanMutationResponse,
  CalculateCgpaPayload,
  CgpaCalculationResult,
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

};

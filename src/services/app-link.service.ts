import { apiClient } from "./api-client";
import {
  AppLink,
  AppLinkListResponse,
  CreateAppLinkPayload,
  QueryAppLinksParams,
  UpdateAppLinkPayload,
} from "@/types/app-link";

function normalizeAppLinkList(
  res: unknown,
  defaultPage = 1,
  defaultLimit = 20
): AppLinkListResponse {
  const container = (res as { data?: unknown; meta?: unknown }) ?? {};
  const rawData = container.data ?? res;

  let items: AppLink[] = [];
  if (Array.isArray(rawData)) {
    items = rawData as AppLink[];
  } else if (
    rawData &&
    typeof rawData === "object" &&
    Array.isArray((rawData as { data?: unknown }).data)
  ) {
    items = (rawData as { data: AppLink[] }).data;
  }

  const rawMeta =
    (container.meta as {
      total?: number;
      page?: number;
      limit?: number;
      totalPages?: number;
    }) ??
    (rawData && typeof rawData === "object"
      ? (
          rawData as {
            meta?: {
              total?: number;
              page?: number;
              limit?: number;
              totalPages?: number;
            };
          }
        ).meta
      : undefined);

  return {
    data: items,
    meta: {
      total: Number(rawMeta?.total ?? items.length),
      page: Number(rawMeta?.page ?? defaultPage),
      limit: Number(rawMeta?.limit ?? defaultLimit),
      totalPages: Math.max(
        1,
        Number(
          rawMeta?.totalPages ?? Math.ceil((rawMeta?.total ?? items.length) / defaultLimit)
        ) || 1
      ),
    },
  };
}

export const appLinkService = {
  /**
   * Public Endpoint: Get latest active app link
   * GET /app-links/latest?platform=ANDROID
   */
  async getLatestAppLink(platform = "ANDROID"): Promise<AppLink | null> {
    try {
      const qs = platform ? `?platform=${encodeURIComponent(platform)}` : "";
      const res = await apiClient.get<AppLink>(`/app-links/latest${qs}`, {
        skipAuth: true,
      });
      const item = (res as { data?: AppLink })?.data ?? (res as unknown as AppLink);
      if (item && typeof item === "object" && "downloadUrl" in item && item.isActive !== false) {
        return item;
      }
      return null;
    } catch {
      return null;
    }
  },

  /**
   * Admin Endpoint: List paginated app links
   * GET /app-links
   */
  async getAppLinks(params?: QueryAppLinksParams): Promise<AppLinkListResponse> {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", String(params.page));
    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.platform) query.set("platform", params.platform);
    if (params?.isActive !== undefined) query.set("isActive", String(params.isActive));

    const qs = query.toString() ? `?${query.toString()}` : "";
    const res = await apiClient.get<unknown>(`/app-links${qs}`);
    return normalizeAppLinkList(res, params?.page || 1, params?.limit || 20);
  },

  /**
   * Admin Endpoint: Get single app link by ID
   * GET /app-links/:id
   */
  async getAppLinkById(id: string): Promise<AppLink> {
    const res = await apiClient.get<AppLink>(`/app-links/${id}`);
    return (res.data ?? (res as unknown as AppLink));
  },

  /**
   * Admin Endpoint: Create a new app link
   * POST /app-links
   */
  async createAppLink(payload: CreateAppLinkPayload): Promise<AppLink> {
    const res = await apiClient.post<AppLink>("/app-links", payload);
    return (res.data ?? (res as unknown as AppLink));
  },

  /**
   * Admin Endpoint: Update an existing app link
   * PATCH /app-links/:id
   */
  async updateAppLink(
    id: string,
    payload: UpdateAppLinkPayload
  ): Promise<AppLink> {
    const res = await apiClient.patch<AppLink>(`/app-links/${id}`, payload);
    return (res.data ?? (res as unknown as AppLink));
  },

  /**
   * Admin Endpoint: Delete an app link
   * DELETE /app-links/:id
   */
  async deleteAppLink(id: string): Promise<boolean> {
    await apiClient.delete(`/app-links/${id}`);
    return true;
  },
};

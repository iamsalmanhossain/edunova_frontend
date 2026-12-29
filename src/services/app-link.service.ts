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
};

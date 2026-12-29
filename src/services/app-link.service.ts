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
};

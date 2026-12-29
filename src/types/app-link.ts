export type AppPlatform = "ANDROID" | "IOS" | string;

export interface AppLink {
  id: string;
  versionName: string;
  downloadUrl: string;
  platform: AppPlatform;
  releaseNotes?: string | null;
  isLatest: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAppLinkPayload {
  versionName: string;
  downloadUrl: string;
  platform?: AppPlatform;
  releaseNotes?: string;
  isLatest?: boolean;
  isActive?: boolean;
}

export type UpdateAppLinkPayload = Partial<CreateAppLinkPayload>;

export interface QueryAppLinksParams {
  page?: number;
  limit?: number;
  platform?: string;
  isActive?: boolean;
}

export interface AppLinkListResponse {
  data: AppLink[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

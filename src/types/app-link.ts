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

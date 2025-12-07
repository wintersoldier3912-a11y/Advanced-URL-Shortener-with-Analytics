export enum DeviceType {
  DESKTOP = 'Desktop',
  MOBILE = 'Mobile',
  TABLET = 'Tablet',
}

export interface ClickData {
  timestamp: string;
  count: number;
}

export interface ReferrerData {
  source: string;
  count: number;
}

export interface GeoData {
  country: string;
  count: number;
}

export interface LinkModel {
  id: string;
  originalUrl: string;
  shortCode: string;
  alias?: string;
  createdAt: string;
  expiresAt?: string;
  totalClicks: number;
  isActive: boolean;
  tags: string[];
  analytics: {
    history: ClickData[];
    devices: { name: string; value: number }[];
    referrers: ReferrerData[];
    geo: GeoData[];
  };
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export type ViewState = 'DASHBOARD' | 'ANALYTICS' | 'SETTINGS';
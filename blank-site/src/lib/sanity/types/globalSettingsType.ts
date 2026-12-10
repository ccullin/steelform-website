// types/sanity.ts
import type { Image } from 'sanity';

export interface SocialLinkType {
  _key?: string;
  url: string;
  platform: 'linkedin' | 'facebook' | 'instagram' | 'youtube';
}

export interface GlobalSettingsSeoType {
  titleSuffix?: string;
  defaultDescription?: string;
  defaultOgImage?: Image;
}

export interface GlobalSettingsType {
  _id: string;
  _type: 'globalSettings';
  businessName: string;
  siteUrl: string;
  phoneNumber: string;
  emailAddress: string;
  businessAddress: string;
  ABN: string;
  socialLinks?: SocialLinkType[];
  logoForLightBackground?: Image;
  logoForDarkBackground?: Image;
  faviconForLightBackground?: Image;
  faviconForDarkBackground?: Image;
  seo?: GlobalSettingsSeoType;
}

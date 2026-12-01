import type { Image } from 'sanity';

export interface SanityTextBlock {
  _key?: string;
  _type: 'block';
  children?: {
    _key?: string;
    _type: 'span';
    text: string;
    marks?: string[];
  }[];
}

export interface GeneralPageType {
  _id?: string;
  _type?: 'page';
  title: string;
  slug: { current: string };
  heroImage?: Image & { alt?: string };
  seo: {
    metaTitle?: string;
    metaDescription?: string;
  };
  summary?: string;
  mainContent?: (SanityTextBlock | (Image & { _type: 'image'; _key?: string }))[];
}


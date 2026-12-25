export type WorkStatus = "draft" | "published";

export interface Category {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export interface WorkImage {
  id: string;
  work_id: string;
  storage_path: string;
  is_cover: boolean;
  display_order: number;
  created_at: string;
  signedUrl?: string;
}

export interface WorkWithRelations {
  id: string;
  title: string;
  slug: string;
  description: string;
  category_id: string | null;
  price: number;
  status: WorkStatus;
  is_featured: boolean;
  focal_point: string;
  created_at: string;
  updated_at: string;
  category: Category | null;
  images: WorkImage[];
}

export interface ImageDraftItem {
  id?: string;
  storage_path: string;
  previewUrl: string;
  is_cover: boolean;
  display_order: number;
}

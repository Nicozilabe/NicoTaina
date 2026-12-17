export type MediaType = "image" | "video" | "pdf";

export type MediaItem = {
  id: string;
  type: MediaType;
  src: string;
  alt: string;
  title?: string;
  caption?: string;
};

export type MemoryEntry = {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  location?: string;
  note?: string;
  media: MediaItem[];
  tags?: string[];
};

export type MemorableCollection = {
  id: string;
  title: string;
  subtitle: string;
  items: MediaItem[];
};

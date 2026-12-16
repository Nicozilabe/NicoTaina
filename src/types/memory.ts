export type MediaType = "image" | "video";

export type MediaItem = {
  id: string;
  type: MediaType;
  src: string;
  alt: string;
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

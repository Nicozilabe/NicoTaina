import type { MemoryEntry } from "@/types/memory";

export const MEMORIES: MemoryEntry[] = [
  {
    id: "mem-2026-12-13",
    date: "2026-12-13",
    title: "13 de diciembre",
    note: "Nuestros momentos del día, guardados para siempre.",
    media: [
      {
        id: "2026-12-13-foto-1",
        type: "image",
        src: "/memories/2026-12-13/foto-1.jpeg",
        alt: "Recuerdo del 13 de diciembre de 2026 - Foto 1",
      },
      {
        id: "2026-12-13-foto-2",
        type: "image",
        src: "/memories/2026-12-13/foto-2.jpeg",
        alt: "Recuerdo del 13 de diciembre de 2026 - Foto 2",
      },
      {
        id: "2026-12-13-video-1",
        type: "video",
        src: "/memories/2026-12-13/video-1.mp4",
        alt: "Recuerdo del 13 de diciembre de 2026 - Video",
      },
    ],
  },
];

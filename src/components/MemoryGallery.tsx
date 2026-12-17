"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Expand,
  Film,
  MapPin,
  X,
} from "lucide-react";
import { formatSpanishLongDate } from "@/lib/dates";
import type { MediaItem, MemoryEntry } from "@/types/memory";

type MemoryGalleryProps = {
  selectedDate: string | null;
  entries: MemoryEntry[];
  datesWithMemories: string[];
  latestMemoryDate: string | null;
  onSelectDate: (date: string | null) => void;
};

export function MemoryGallery({
  selectedDate,
  entries,
  datesWithMemories,
  latestMemoryDate,
  onSelectDate,
}: MemoryGalleryProps) {
  const allMedia = useMemo(
    () => entries.flatMap((entry) => entry.media),
    [entries]
  );

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Close lightbox whenever selectedDate changes
  useEffect(() => {
    setLightboxIndex(null);
  }, [selectedDate]);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showPrevMedia = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || allMedia.length === 0) return null;
      return (prev - 1 + allMedia.length) % allMedia.length;
    });
  }, [allMedia.length]);

  const showNextMedia = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || allMedia.length === 0) return null;
      return (prev + 1) % allMedia.length;
    });
  }, [allMedia.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showPrevMedia();
      if (event.key === "ArrowRight") showNextMedia();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, closeLightbox, showPrevMedia, showNextMedia]);

  // Previous / Next day with memories relative to selectedDate
  const prevMemoryDate = useMemo(() => {
    if (selectedDate === null) return null;
    const earlier = datesWithMemories.filter((d) => d < selectedDate);
    return earlier.length > 0 ? earlier[earlier.length - 1] : null;
  }, [datesWithMemories, selectedDate]);

  const nextMemoryDate = useMemo(() => {
    if (selectedDate === null) return null;
    const later = datesWithMemories.filter((d) => d > selectedDate);
    return later.length > 0 ? later[0] : null;
  }, [datesWithMemories, selectedDate]);

  const activeMedia: MediaItem | null =
    lightboxIndex !== null ? allMedia[lightboxIndex] ?? null : null;

  const isAnniversaryDay = selectedDate?.endsWith("-04-07") ?? false;

  return (
    <section className="space-y-6">
      {/* Header + Quick Navigation */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-card)] p-5 shadow-[0_8px_30px_rgb(42,36,33,0.04)] sm:flex-row sm:items-center">
        {selectedDate === null ? (
          <>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-rose-deep)]">
                Línea de tiempo
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--ink-primary)] sm:text-3xl">
                Todos nuestros recuerdos
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <span className="rounded-full bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-medium text-[var(--ink-muted)]">
                {entries.length} {entries.length === 1 ? "día" : "días"}
              </span>
              <span className="rounded-full bg-[var(--accent-rose-soft)] px-3 py-1.5 text-xs font-medium text-[var(--accent-rose-deep)]">
                {allMedia.length}{" "}
                {allMedia.length === 1 ? "recuerdo" : "recuerdos"}
              </span>
            </div>
          </>
        ) : (
          <>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-rose-deep)]">
                {isAnniversaryDay
                  ? "Día de aniversario · 7/4"
                  : "Recuerdos del día"}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--ink-primary)] sm:text-3xl">
                {formatSpanishLongDate(selectedDate)}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => onSelectDate(null)}
                className="rounded-xl bg-[var(--accent-rose-soft)] px-3 py-2 text-xs font-medium text-[var(--accent-rose-deep)] transition hover:bg-[var(--accent-rose)] hover:text-white"
              >
                Ver todos
              </button>
              <button
                type="button"
                disabled={!prevMemoryDate}
                onClick={() => prevMemoryDate && onSelectDate(prevMemoryDate)}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)] transition hover:border-[var(--accent-rose)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Día anterior
              </button>
              <button
                type="button"
                disabled={!nextMemoryDate}
                onClick={() => nextMemoryDate && onSelectDate(nextMemoryDate)}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)] transition hover:border-[var(--accent-rose)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Día siguiente
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Empty state if selected day has no memories */}
      {entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-warm)] bg-[var(--surface-card)]/70 px-6 py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface-soft)] text-[var(--accent-rose)]">
            <Camera className="h-5 w-5" />
          </div>
          <h3 className="font-display text-xl font-medium text-[var(--ink-primary)]">
            Todavía no hay recuerdos guardados para este día
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-[var(--ink-muted)]">
            Podés volver a ver toda la línea de tiempo o elegir un día marcado
            en el calendario.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => onSelectDate(null)}
              className="rounded-xl bg-[var(--accent-rose)] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[var(--accent-rose-deep)]"
            >
              Ver todos los recuerdos
            </button>
            {latestMemoryDate && latestMemoryDate !== selectedDate && (
              <button
                type="button"
                onClick={() => onSelectDate(latestMemoryDate)}
                className="rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] transition hover:border-[var(--accent-rose)]"
              >
                Ir al último recuerdo
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {entries.map((entry) => (
            <article
              key={entry.id}
              className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-card)] p-5 shadow-[0_8px_30px_rgb(42,36,33,0.04)] sm:p-6"
            >
              <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-warm)]/70 pb-4">
                <div>
                  {selectedDate === null && (
                    <button
                      type="button"
                      onClick={() => onSelectDate(entry.date)}
                      className="mb-1 inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-rose-deep)] transition hover:underline"
                    >
                      {formatSpanishLongDate(entry.date)}
                    </button>
                  )}
                  <h3 className="font-display text-xl font-semibold text-[var(--ink-primary)] sm:text-2xl">
                    {entry.title}
                  </h3>
                  {entry.note && (
                    <p className="mt-1 text-sm leading-relaxed text-[var(--ink-muted)]">
                      {entry.note}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {entry.location && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-soft)] px-3 py-1 text-xs font-medium text-[var(--ink-muted)]">
                      <MapPin className="h-3.5 w-3.5 text-[var(--accent-rose)]" />
                      {entry.location}
                    </span>
                  )}
                  <span className="rounded-full bg-[var(--accent-rose-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-rose-deep)]">
                    {entry.media.length}{" "}
                    {entry.media.length === 1 ? "archivo" : "archivos"}
                  </span>
                </div>
              </div>

              {/* Responsive Media Grid */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {entry.media.map((item) => {
                  const mediaIndex = allMedia.findIndex(
                    (m) => m.id === item.id
                  );

                  if (item.type === "video") {
                    return (
                      <div
                        key={item.id}
                        className="group relative overflow-hidden rounded-xl border border-[var(--border-warm)] bg-[#191614] sm:col-span-2"
                      >
                        <div className="flex items-center justify-between border-b border-white/10 bg-[#231e1b] px-3.5 py-2 text-xs text-white/80">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <Film className="h-3.5 w-3.5 text-[var(--accent-rose)]" />
                            Video del recuerdo
                          </span>
                          <button
                            type="button"
                            onClick={() => setLightboxIndex(mediaIndex)}
                            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-white/80 transition hover:bg-white/10 hover:text-white"
                          >
                            <Expand className="h-3.5 w-3.5" />
                            Ampliar
                          </button>
                        </div>
                        <video
                          src={item.src}
                          controls
                          playsInline
                          preload="metadata"
                          className="max-h-[520px] w-full bg-black object-contain"
                        />
                        {item.caption && (
                          <p className="bg-[#231e1b] px-3.5 py-2 text-xs text-white/80">
                            {item.caption}
                          </p>
                        )}
                      </div>
                    );
                  }

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLightboxIndex(mediaIndex)}
                      className="group relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-[var(--border-warm)] bg-[var(--surface-soft)] text-left focus:outline-none focus:ring-2 focus:ring-[var(--accent-rose)]"
                    >
                      <img
                        src={item.src}
                        alt={item.alt}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                      <span className="pointer-events-none absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                        <Expand className="h-4 w-4" />
                      </span>
                      {item.caption && (
                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-3.5 pb-3 pt-8 text-xs text-white">
                          {item.caption}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {activeMedia && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Vista ampliada del recuerdo"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-sm"
          onClick={closeLightbox}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex w-full items-center justify-between text-xs text-white/80">
              <span>
                {lightboxIndex + 1} / {allMedia.length}
              </span>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Cerrar vista ampliada"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex w-full items-center justify-center">
              {allMedia.length > 1 && (
                <button
                  type="button"
                  onClick={showPrevMedia}
                  aria-label="Anterior"
                  className="absolute left-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white transition hover:bg-black/80"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              {activeMedia.type === "video" ? (
                <video
                  key={activeMedia.id}
                  src={activeMedia.src}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[78vh] w-full rounded-xl bg-black object-contain"
                />
              ) : (
                <img
                  src={activeMedia.src}
                  alt={activeMedia.alt}
                  className="max-h-[78vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
                />
              )}

              {allMedia.length > 1 && (
                <button
                  type="button"
                  onClick={showNextMedia}
                  aria-label="Siguiente"
                  className="absolute right-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white transition hover:bg-black/80"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            {activeMedia.caption && (
              <p className="mt-3 text-center text-sm text-white/90">
                {activeMedia.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

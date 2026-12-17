"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  Expand,
  ExternalLink,
  FileText,
  Film,
  Sparkles,
  X,
} from "lucide-react";
import type { MediaItem, MemorableCollection } from "@/types/memory";

type MemorableMemoriesProps = {
  collection: MemorableCollection;
};

export function MemorableMemories({ collection }: MemorableMemoriesProps) {
  const pdfItems = useMemo(
    () => collection.items.filter((item) => item.type === "pdf"),
    [collection.items]
  );

  const visualItems = useMemo(
    () =>
      collection.items.filter(
        (item) => item.type === "image" || item.type === "video"
      ),
    [collection.items]
  );

  const [activePdf, setActivePdf] = useState<MediaItem | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const closePdfModal = useCallback(() => setActivePdf(null), []);

  const showPrevMedia = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || visualItems.length === 0) return null;
      return (prev - 1 + visualItems.length) % visualItems.length;
    });
  }, [visualItems.length]);

  const showNextMedia = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || visualItems.length === 0) return null;
      return (prev + 1) % visualItems.length;
    });
  }, [visualItems.length]);

  useEffect(() => {
    if (activePdf === null && lightboxIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (activePdf !== null) closePdfModal();
        if (lightboxIndex !== null) closeLightbox();
      }
      if (lightboxIndex !== null) {
        if (event.key === "ArrowLeft") showPrevMedia();
        if (event.key === "ArrowRight") showNextMedia();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activePdf, lightboxIndex, closePdfModal, closeLightbox, showPrevMedia, showNextMedia]);

  const activeVisual: MediaItem | null =
    lightboxIndex !== null ? visualItems[lightboxIndex] ?? null : null;

  return (
    <section className="space-y-6">
      {/* Editorial Header */}
      <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-card)] p-6 shadow-[0_8px_30px_rgb(42,36,33,0.04)]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-rose-deep)]">
              <Sparkles className="h-3.5 w-3.5" />
              Colección especial
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--ink-primary)] sm:text-3xl">
              {collection.title}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
              {collection.subtitle}
            </p>
          </div>
          <span className="self-start rounded-full bg-[var(--accent-rose-soft)] px-3.5 py-1.5 text-xs font-medium text-[var(--accent-rose-deep)] sm:self-auto">
            {collection.items.length}{" "}
            {collection.items.length === 1 ? "recuerdo" : "recuerdos"}
          </span>
        </div>
      </div>

      {/* Featured PDF Keepsakes */}
      {pdfItems.length > 0 && (
        <div className="space-y-4">
          {pdfItems.map((pdf) => (
            <article
              key={pdf.id}
              className="rounded-2xl border border-[var(--accent-rose)]/30 bg-gradient-to-br from-[#fffaf8] via-[var(--surface-card)] to-[#fdf1ef] p-5 shadow-[0_8px_30px_rgb(42,36,33,0.04)] sm:p-6"
            >
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-rose-soft)] text-[var(--accent-rose-deep)]">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-rose-deep)]">
                      Documento especial · PDF
                    </p>
                    <h3 className="mt-0.5 font-display text-2xl font-semibold text-[var(--ink-primary)]">
                      {pdf.title ?? pdf.alt}
                    </h3>
                    {pdf.caption && (
                      <p className="mt-1 text-sm text-[var(--ink-muted)]">
                        {pdf.caption}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActivePdf(pdf)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-rose)] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[var(--accent-rose-deep)]"
                  >
                    <BookOpen className="h-4 w-4" />
                    Leer acá
                  </button>
                  <a
                    href={pdf.src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-warm)] bg-[var(--surface-card)] px-3.5 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition hover:border-[var(--accent-rose)] hover:text-[var(--accent-rose-deep)]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Abrir PDF
                  </a>
                  <a
                    href={pdf.src}
                    download
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3.5 py-2.5 text-sm font-medium text-[var(--ink-muted)] transition hover:border-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  >
                    <Download className="h-4 w-4" />
                    Descargar
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Photos & Videos Grid */}
      {visualItems.length > 0 && (
        <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-card)] p-5 shadow-[0_8px_30px_rgb(42,36,33,0.04)] sm:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {visualItems.map((item, idx) => {
              if (item.type === "video") {
                return (
                  <div
                    key={item.id}
                    className="group relative overflow-hidden rounded-xl border border-[var(--border-warm)] bg-[#191614] sm:col-span-2"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 bg-[#231e1b] px-3.5 py-2 text-xs text-white/80">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Film className="h-3.5 w-3.5 text-[var(--accent-rose)]" />
                        Video memorable
                      </span>
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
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
                      className="max-h-[540px] w-full bg-black object-contain"
                    />
                  </div>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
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
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* PDF Reader Modal */}
      {activePdf && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePdf.title ?? activePdf.alt}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={closePdfModal}
        >
          <div
            className="flex w-full max-w-5xl flex-col rounded-2xl bg-[var(--surface-card)] p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-warm)] pb-3">
              <div className="flex items-center gap-2.5">
                <FileText className="h-5 w-5 text-[var(--accent-rose)]" />
                <h3 className="font-display text-lg font-semibold text-[var(--ink-primary)] sm:text-xl">
                  {activePdf.title ?? activePdf.alt}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={activePdf.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-warm)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition hover:border-[var(--accent-rose)]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Nueva pestaña
                </a>
                <button
                  type="button"
                  onClick={closePdfModal}
                  aria-label="Cerrar lector de PDF"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--surface-soft)] text-[var(--ink-primary)] transition hover:bg-[var(--accent-rose-soft)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <iframe
              src={activePdf.src}
              title={activePdf.title ?? activePdf.alt}
              className="h-[80vh] w-full rounded-lg bg-white"
            />
          </div>
        </div>
      )}

      {/* Visual Lightbox Modal */}
      {activeVisual && lightboxIndex !== null && (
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
                {lightboxIndex + 1} / {visualItems.length}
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
              {visualItems.length > 1 && (
                <button
                  type="button"
                  onClick={showPrevMedia}
                  aria-label="Anterior"
                  className="absolute left-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white transition hover:bg-black/80"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              {activeVisual.type === "video" ? (
                <video
                  key={activeVisual.id}
                  src={activeVisual.src}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[78vh] w-full rounded-xl bg-black object-contain"
                />
              ) : (
                <img
                  src={activeVisual.src}
                  alt={activeVisual.alt}
                  className="max-h-[78vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
                />
              )}

              {visualItems.length > 1 && (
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
          </div>
        </div>
      )}
    </section>
  );
}

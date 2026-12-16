"use client";

import { useMemo, useState } from "react";
import { Heart } from "lucide-react";
import { AnniversaryCountdown } from "@/components/AnniversaryCountdown";
import { MemoryCalendar } from "@/components/MemoryCalendar";
import { MemoryGallery } from "@/components/MemoryGallery";
import { toDateKey } from "@/lib/dates";
import {
  getDatesWithMemories,
  getLatestMemoryDate,
  getMemoriesByDate,
  getMemoryCountByDate,
} from "@/lib/memories";
import type { MemoryEntry } from "@/types/memory";

type AlbumShellProps = {
  memories: MemoryEntry[];
};

export function AlbumShell({ memories }: AlbumShellProps) {
  const latestMemoryDate = useMemo(
    () => getLatestMemoryDate(memories),
    [memories]
  );

  const [selectedDate, setSelectedDate] = useState<string>(
    () => latestMemoryDate ?? toDateKey(new Date())
  );

  const datesWithMemories = useMemo(
    () => getDatesWithMemories(memories),
    [memories]
  );

  const memoryCountByDate = useMemo(
    () => getMemoryCountByDate(memories),
    [memories]
  );

  const entriesForSelectedDate = useMemo(
    () => getMemoriesByDate(selectedDate, memories),
    [selectedDate, memories]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Header */}
      <header className="mb-7 flex flex-col gap-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-rose-deep)]">
              <Heart className="h-3.5 w-3.5 fill-current text-[var(--accent-rose)]" />
              Álbum de recuerdos
            </p>
            <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-5xl">
              Nico &amp; Taina
            </h1>
          </div>
          <p className="max-w-sm text-sm text-[var(--ink-muted)] sm:text-right">
            Un lugar privado para guardar nuestros días, fotos y videos juntos.
          </p>
        </div>

        <AnniversaryCountdown />
      </header>

      {/* Main Content: Sticky Calendar + Day Gallery */}
      <main className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[340px_1fr] lg:gap-8">
        <div className="lg:sticky lg:top-6">
          <MemoryCalendar
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            memoryCountByDate={memoryCountByDate}
            latestMemoryDate={latestMemoryDate}
          />
        </div>

        <MemoryGallery
          selectedDate={selectedDate}
          entries={entriesForSelectedDate}
          datesWithMemories={datesWithMemories}
          latestMemoryDate={latestMemoryDate}
          onSelectDate={setSelectedDate}
        />
      </main>
    </div>
  );
}

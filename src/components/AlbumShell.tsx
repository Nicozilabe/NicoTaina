"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Heart, LogOut, Sparkles } from "lucide-react";
import { AnniversaryCountdown } from "@/components/AnniversaryCountdown";
import { MemorableMemories } from "@/components/MemorableMemories";
import { MemoryCalendar } from "@/components/MemoryCalendar";
import { MemoryGallery } from "@/components/MemoryGallery";
import {
  getDatesWithMemories,
  getLatestMemoryDate,
  getMemoriesByDate,
  getMemoryCountByDate,
} from "@/lib/memories";
import type { AuthUser } from "@/lib/auth";
import type { MemorableCollection, MemoryEntry } from "@/types/memory";

type AlbumTab = "calendar" | "memorables";

type AlbumShellProps = {
  memories: MemoryEntry[];
  memorableCollection: MemorableCollection;
  currentUser: AuthUser;
};

export function AlbumShell({
  memories,
  memorableCollection,
  currentUser,
}: AlbumShellProps) {
  const router = useRouter();
  const latestMemoryDate = useMemo(
    () => getLatestMemoryDate(memories),
    [memories]
  );

  const [activeTab, setActiveTab] = useState<AlbumTab>("calendar");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  const datesWithMemories = useMemo(
    () => getDatesWithMemories(memories),
    [memories]
  );

  const memoryCountByDate = useMemo(
    () => getMemoryCountByDate(memories),
    [memories]
  );

  const visibleEntries = useMemo(
    () =>
      selectedDate === null
        ? memories
        : getMemoriesByDate(selectedDate, memories),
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
          <div className="flex flex-col items-start gap-2.5 sm:items-end">
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-[var(--border-warm)] bg-[var(--surface-card)] px-3 py-1 text-xs font-medium text-[var(--ink-primary)]">
                Hola, {currentUser.displayName}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-1 text-xs font-medium text-[var(--ink-muted)] transition hover:border-[var(--accent-rose)] hover:text-[var(--accent-rose-deep)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut className="h-3.5 w-3.5" />
                {loggingOut ? "Saliendo..." : "Salir"}
              </button>
            </div>
            <p className="max-w-sm text-sm text-[var(--ink-muted)] sm:text-right">
              Un lugar privado para guardar nuestros días, fotos y videos juntos.
            </p>
          </div>
        </div>

        <AnniversaryCountdown />

        {/* Section Tabs */}
        <nav
          aria-label="Secciones del álbum"
          className="inline-flex w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-card)] p-1.5 shadow-[0_8px_30px_rgb(42,36,33,0.03)] sm:w-auto sm:self-start"
        >
          <button
            type="button"
            onClick={() => setActiveTab("calendar")}
            aria-pressed={activeTab === "calendar"}
            className={[
              "inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition sm:flex-initial",
              activeTab === "calendar"
                ? "bg-[var(--accent-rose)] text-white shadow-sm"
                : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]",
            ].join(" ")}
          >
            <CalendarDays className="h-4 w-4" />
            <span>Álbum</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("memorables")}
            aria-pressed={activeTab === "memorables"}
            className={[
              "inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition sm:flex-initial",
              activeTab === "memorables"
                ? "bg-[var(--accent-rose)] text-white shadow-sm"
                : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]",
            ].join(" ")}
          >
            <Sparkles className="h-4 w-4" />
            <span>Recuerdos Memorables</span>
            <span
              className={[
                "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                activeTab === "memorables"
                  ? "bg-white/20 text-white"
                  : "bg-[var(--accent-rose-soft)] text-[var(--accent-rose-deep)]",
              ].join(" ")}
            >
              {memorableCollection.items.length}
            </span>
          </button>
        </nav>
      </header>

      {/* Main Content */}
      {activeTab === "calendar" ? (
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
            entries={visibleEntries}
            datesWithMemories={datesWithMemories}
            latestMemoryDate={latestMemoryDate}
            onSelectDate={setSelectedDate}
          />
        </main>
      ) : (
        <main>
          <MemorableMemories collection={memorableCollection} />
        </main>
      )}
    </div>
  );
}

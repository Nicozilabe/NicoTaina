"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import {
  formatSpanishMonthYear,
  parseLocalDate,
  toDateKey,
} from "@/lib/dates";

type MemoryCalendarProps = {
  selectedDate: string | null;
  onSelectDate: (date: string | null) => void;
  memoryCountByDate: Record<string, number>;
  latestMemoryDate: string | null;
};

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export function MemoryCalendar({
  selectedDate,
  onSelectDate,
  memoryCountByDate,
  latestMemoryDate,
}: MemoryCalendarProps) {
  const initialDate = useMemo(() => {
    const fallback = selectedDate ?? latestMemoryDate;
    return fallback ? parseLocalDate(fallback) : new Date();
  }, [selectedDate, latestMemoryDate]);

  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [todayKey, setTodayKey] = useState<string | null>(null);

  useEffect(() => {
    setTodayKey(toDateKey(new Date()));
  }, []);

  // Keep calendar month in sync when user jumps to a specific day
  useEffect(() => {
    if (selectedDate === null) return;
    const parsed = parseLocalDate(selectedDate);
    setViewYear(parsed.getFullYear());
    setViewMonth(parsed.getMonth());
  }, [selectedDate]);

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;

    const cells: Array<{
      dateKey: string;
      dayNumber: number;
      inCurrentMonth: boolean;
      isAnniversary: boolean;
    }> = [];

    // Leading days from previous month
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();
    for (let i = startOffset - 1; i >= 0; i--) {
      const dayNumber = prevMonthDays - i;
      const date = new Date(viewYear, viewMonth - 1, dayNumber);
      cells.push({
        dateKey: toDateKey(date),
        dayNumber,
        inCurrentMonth: false,
        isAnniversary: date.getMonth() === 3 && date.getDate() === 7,
      });
    }

    // Current month days
    for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber++) {
      const date = new Date(viewYear, viewMonth, dayNumber);
      cells.push({
        dateKey: toDateKey(date),
        dayNumber,
        inCurrentMonth: true,
        isAnniversary: viewMonth === 3 && dayNumber === 7,
      });
    }

    // Trailing days to complete 6 rows or full week
    const remainder = cells.length % 7;
    if (remainder !== 0) {
      const trailingCount = 7 - remainder;
      for (let i = 1; i <= trailingCount; i++) {
        const date = new Date(viewYear, viewMonth + 1, i);
        cells.push({
          dateKey: toDateKey(date),
          dayNumber: i,
          inCurrentMonth: false,
          isAnniversary: date.getMonth() === 3 && date.getDate() === 7,
        });
      }
    }

    return cells;
  }, [viewYear, viewMonth]);

  const goToPreviousMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goToNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    onSelectDate(toDateKey(now));
  };

  const handleJumpLatest = () => {
    if (!latestMemoryDate) return;
    onSelectDate(latestMemoryDate);
  };

  const daysWithMemoriesCount = Object.keys(memoryCountByDate).length;

  return (
    <aside className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-card)] p-5 shadow-[0_8px_30px_rgb(42,36,33,0.04)]">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ink-muted)]">
          <CalendarDays className="h-4 w-4 text-[var(--accent-rose)]" />
          <span>Calendario</span>
        </div>
        <span className="rounded-full bg-[var(--surface-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink-muted)]">
          {daysWithMemoriesCount}{" "}
          {daysWithMemoriesCount === 1 ? "día guardado" : "días guardados"}
        </span>
      </div>

      {/* Month header */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
          {formatSpanishMonthYear(viewYear, viewMonth)}
        </h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={goToPreviousMonth}
            aria-label="Mes anterior"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-warm)] bg-[var(--bg-ivory)] text-[var(--ink-primary)] transition hover:border-[var(--accent-rose)] hover:text-[var(--accent-rose)]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goToNextMonth}
            aria-label="Mes siguiente"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-warm)] bg-[var(--bg-ivory)] text-[var(--ink-primary)] transition hover:border-[var(--accent-rose)] hover:text-[var(--accent-rose)]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="mb-1.5 grid grid-cols-7 text-center">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarCells.map((cell) => {
          const mediaCount = memoryCountByDate[cell.dateKey] ?? 0;
          const hasMemories = mediaCount > 0;
          const isSelected = cell.dateKey === selectedDate;
          const isToday = todayKey === cell.dateKey;

          return (
            <button
              key={cell.dateKey}
              type="button"
              onClick={() =>
                onSelectDate(isSelected ? null : cell.dateKey)
              }
              title={
                hasMemories
                  ? `${cell.dateKey}: ${mediaCount} ${
                      mediaCount === 1 ? "recuerdo" : "recuerdos"
                    }`
                  : cell.isAnniversary
                  ? "7 de abril — ¡Nuestro aniversario!"
                  : cell.dateKey
              }
              aria-label={`Seleccionar ${cell.dateKey}${
                hasMemories ? ` (${mediaCount} recuerdos)` : ""
              }`}
              aria-pressed={isSelected}
              className={[
                "relative flex h-10 flex-col items-center justify-center rounded-xl text-sm transition-all",
                !cell.inCurrentMonth && !isSelected
                  ? "text-[var(--ink-muted)]/40 hover:bg-[var(--surface-soft)]/50"
                  : "",
                cell.inCurrentMonth && !isSelected && !hasMemories
                  ? "text-[var(--ink-primary)] hover:bg-[var(--surface-soft)]"
                  : "",
                hasMemories && !isSelected
                  ? "bg-[var(--accent-rose-soft)]/70 font-semibold text-[var(--accent-rose-deep)] hover:bg-[var(--accent-rose-soft)]"
                  : "",
                isSelected
                  ? "bg-[var(--accent-rose)] font-semibold text-white shadow-sm"
                  : "",
                isToday && !isSelected
                  ? "ring-1 ring-[var(--accent-rose)]/50"
                  : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <span className="leading-none">{cell.dayNumber}</span>

              {/* Indicators */}
              <span className="mt-1 flex h-1.5 items-center gap-0.5">
                {cell.isAnniversary && (
                  <Heart
                    className={`h-2.5 w-2.5 fill-current ${
                      isSelected ? "text-white" : "text-[var(--accent-rose)]"
                    }`}
                  />
                )}
                {hasMemories && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isSelected ? "bg-white" : "bg-[var(--accent-rose)]"
                    }`}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Quick actions + legend */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-warm)] pt-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectDate(null)}
            aria-pressed={selectedDate === null}
            className={[
              "rounded-lg px-2.5 py-1.5 text-xs font-medium transition",
              selectedDate === null
                ? "bg-[var(--accent-rose)] text-white shadow-sm"
                : "border border-[var(--border-warm)] bg-[var(--bg-ivory)] text-[var(--ink-primary)] hover:border-[var(--accent-rose)]",
            ].join(" ")}
          >
            Todos
          </button>
          {latestMemoryDate && (
            <button
              type="button"
              onClick={handleJumpLatest}
              className="rounded-lg bg-[var(--accent-rose-soft)] px-2.5 py-1.5 text-xs font-medium text-[var(--accent-rose-deep)] transition hover:bg-[var(--accent-rose)] hover:text-white"
            >
              Último recuerdo
            </button>
          )}
          <button
            type="button"
            onClick={handleJumpToday}
            className="rounded-lg border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-muted)] transition hover:border-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            Hoy
          </button>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-[var(--ink-muted)]">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-rose)]" />
            Con fotos
          </span>
          <span className="inline-flex items-center gap-1">
            <Heart className="h-2.5 w-2.5 fill-current text-[var(--accent-rose)]" />
            7/4
          </span>
        </div>
      </div>
    </aside>
  );
}

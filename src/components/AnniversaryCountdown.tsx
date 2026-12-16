"use client";

import { useEffect, useState } from "react";
import { Heart, Sparkles } from "lucide-react";

type CountdownState =
  | { kind: "loading" }
  | { kind: "today"; year: number }
  | {
      kind: "counting";
      targetYear: number;
      days: number;
      hours: number;
      minutes: number;
      seconds: number;
    };

function computeCountdown(now: Date): CountdownState {
  const month = now.getMonth(); // 0-indexed: April = 3
  const day = now.getDate();
  const currentYear = now.getFullYear();

  if (month === 3 && day === 7) {
    return { kind: "today", year: currentYear };
  }

  // Next April 7 at 00:00:00 local time
  let targetYear = currentYear;
  if (month > 3 || (month === 3 && day > 7)) {
    targetYear = currentYear + 1;
  }

  const target = new Date(targetYear, 3, 7, 0, 0, 0, 0);
  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    kind: "counting",
    targetYear,
    days,
    hours,
    minutes,
    seconds,
  };
}

export function AnniversaryCountdown() {
  const [state, setState] = useState<CountdownState>({ kind: "loading" });

  useEffect(() => {
    const update = () => setState(computeCountdown(new Date()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (state.kind === "today") {
    return (
      <section
        aria-label="Aniversario"
        className="relative overflow-hidden rounded-2xl border border-[var(--accent-rose)]/30 bg-gradient-to-br from-[#fff5f4] via-white to-[#fdf0ed] p-5 shadow-sm"
      >
        <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent-rose)] text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-rose-deep)]">
                7 de abril de {state.year}
              </p>
              <h2 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
                ¡Feliz aniversario! ❤️
              </h2>
            </div>
          </div>
          <p className="text-sm text-[var(--ink-muted)]">
            Hoy celebramos un capítulo más de nuestra historia.
          </p>
        </div>
      </section>
    );
  }

  const units =
    state.kind === "counting"
      ? [
          { label: "Días", value: String(state.days) },
          { label: "Horas", value: String(state.hours).padStart(2, "0") },
          { label: "Min", value: String(state.minutes).padStart(2, "0") },
          { label: "Seg", value: String(state.seconds).padStart(2, "0") },
        ]
      : [
          { label: "Días", value: "--" },
          { label: "Horas", value: "--" },
          { label: "Min", value: "--" },
          { label: "Seg", value: "--" },
        ];

  return (
    <section
      aria-label="Cuenta regresiva para nuestro aniversario"
      className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-card)] px-5 py-4 shadow-[0_8px_30px_rgb(42,36,33,0.04)]"
    >
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent-rose-soft)] text-[var(--accent-rose)]">
            <Heart className="h-5 w-5 fill-current" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-rose-deep)]">
              Próximo aniversario · 7 de abril
              {state.kind === "counting" ? ` de ${state.targetYear}` : ""}
            </p>
            <p className="font-display text-lg font-medium text-[var(--ink-primary)] sm:text-xl">
              Cuenta regresiva para nuestro 7/4
            </p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
          {units.map((unit) => (
            <div
              key={unit.label}
              className="flex min-w-[58px] flex-col items-center rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-2.5 py-2 sm:min-w-[66px]"
            >
              <span className="font-display text-xl font-semibold tabular-nums leading-tight text-[var(--ink-primary)] sm:text-2xl">
                {unit.value}
              </span>
              <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                {unit.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

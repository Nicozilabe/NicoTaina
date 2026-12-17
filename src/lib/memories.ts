import { MEMORABLE_COLLECTION, MEMORIES } from "@/data/memories";
import type { MemorableCollection, MemoryEntry } from "@/types/memory";

/**
 * Capa de acceso a los recuerdos.
 * Hoy lee del arreglo estático en `src/data/memories.ts`.
 * A futuro, para pasar a CRUD con base de datos (ej. Supabase),
 * solo hace falta reemplazar la implementación de estas funciones.
 */

export function getAllMemories(): MemoryEntry[] {
  return [...MEMORIES].sort((a, b) => b.date.localeCompare(a.date));
}

export function getMemorableCollection(): MemorableCollection {
  return MEMORABLE_COLLECTION;
}

export function getMemoriesByDate(
  date: string,
  memories: MemoryEntry[] = MEMORIES
): MemoryEntry[] {
  return memories.filter((entry) => entry.date === date);
}

export function getDatesWithMemories(
  memories: MemoryEntry[] = MEMORIES
): string[] {
  const uniqueDates = new Set(memories.map((entry) => entry.date));
  return Array.from(uniqueDates).sort((a, b) => a.localeCompare(b));
}

export function getLatestMemoryDate(
  memories: MemoryEntry[] = MEMORIES
): string | null {
  if (memories.length === 0) return null;
  const sorted = [...memories].sort((a, b) => b.date.localeCompare(a.date));
  return sorted[0].date;
}

export function getMemoryCountByDate(
  memories: MemoryEntry[] = MEMORIES
): Record<string, number> {
  return memories.reduce<Record<string, number>>((acc, entry) => {
    acc[entry.date] = (acc[entry.date] ?? 0) + entry.media.length;
    return acc;
  }, {});
}

export interface DepartureCountdown {
  status: 'upcoming' | 'ongoing' | 'completed';
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

// Departure: December 12, 2026 at 00:00 local time; Return: December 20, 2026
const DEPARTURE_TARGET = new Date(2026, 11, 12, 0, 0, 0).getTime();
const TRIP_END_TARGET = new Date(2026, 11, 20, 23, 59, 59).getTime();

export function getDepartureCountdown(
  nowMs: number = Date.now()
): DepartureCountdown {
  if (nowMs >= DEPARTURE_TARGET && nowMs <= TRIP_END_TARGET) {
    return { status: 'ongoing', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  if (nowMs > TRIP_END_TARGET) {
    return { status: 'completed', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const diffMs = Math.max(0, DEPARTURE_TARGET - nowMs);
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { status: 'upcoming', days, hours, minutes, seconds };
}

export function padCountdownUnit(value: number): string {
  return String(Math.max(0, value)).padStart(2, '0');
}

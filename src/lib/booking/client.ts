/** Browser-side helper for /api/availability. Throws when the times could not be loaded. */
export async function fetchAvailability(serviceId: string, query: { month: string } | { date: string }, signal?: AbortSignal): Promise<string[]> {
  const res = await fetch(`/api/availability?${new URLSearchParams({ service: serviceId, ...query })}`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { dates?: string[]; slots?: { time: string }[] };
  return "month" in query ? (data.dates ?? []) : (data.slots ?? []).map((s) => s.time);
}

/** History status filters. Each maps one or more raw booking statuses to a
 *  friendly label; a filter only shows when the history actually contains it. */
export const STATUS_FILTERS: { key: string; label: string; match: (status: string) => boolean }[] =
  [
    { key: "all", label: "All", match: () => true },
    { key: "confirmed", label: "Confirmed", match: (s) => s === "confirmed" },
    { key: "completed", label: "Completed", match: (s) => s === "completed" },
    {
      key: "cancelled",
      label: "Cancelled",
      match: (s) => s === "cancelled" || s === "rejected",
    },
    { key: "no_show", label: "No-show", match: (s) => s === "no_show" },
    { key: "pending", label: "Pending", match: (s) => s === "pending" },
  ];

export const ALL_HOSTS = "all";

/** The distinct hosts in a history, sorted by name. */
export function historyHosts(history: { host?: string }[]): string[] {
  return [...new Set(history.map((b) => b.host).filter((h): h is string => !!h))].sort((a, b) =>
    a.localeCompare(b),
  );
}

/** Bookings matching a status filter key and, when given, one host. */
export function filterHistory<T extends { status: string; host?: string }>(
  history: T[],
  statusKey: string,
  host: string = ALL_HOSTS,
): T[] {
  const status = STATUS_FILTERS.find((f) => f.key === statusKey) ?? STATUS_FILTERS[0]!;
  return history.filter((b) => status.match(b.status) && (host === ALL_HOSTS || b.host === host));
}

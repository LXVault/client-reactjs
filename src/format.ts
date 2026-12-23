type Timestamp = string | null | undefined;

/** A timestamp as local date and time, or a dash when there is none. */
export function formatDateTime(value: Timestamp): string {
  return value ? new Date(value).toLocaleString() : '—';
}

/** A timestamp as a local date only, or a dash when there is none. */
export function formatDate(value: Timestamp): string {
  return value ? new Date(value).toLocaleDateString() : '—';
}

export function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

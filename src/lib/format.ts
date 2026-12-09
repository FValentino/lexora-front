const dateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });
const numberFormatter = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 1 });

const KB = 1024;
const MB = KB * 1024;

export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(isoDate));
}

export function formatFileSize(bytes: number): string {
  if (bytes < MB) return `${numberFormatter.format(bytes / KB)} KB`;
  return `${numberFormatter.format(bytes / MB)} MB`;
}
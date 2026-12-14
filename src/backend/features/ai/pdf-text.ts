import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

export async function extractPdfPages(
  bytes: Buffer,
  maxPages = 30,
): Promise<Array<{ pageNumber: number; text: string }>> {
  const loadingTask = getDocument({
    data: new Uint8Array(bytes),
    useSystemFonts: true,
  });
  const document = await loadingTask.promise;

  try {
    if (document.numPages > maxPages) {
      throw new Error("PDF_TOO_MANY_PAGES");
    }

    const pages: Array<{ pageNumber: number; text: string }> = [];
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      const text = content.items
        .flatMap((item) => "str" in item ? [item.str] : [])
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      pages.push({ pageNumber, text });
    }
    return pages;
  } finally {
    await loadingTask.destroy();
  }
}

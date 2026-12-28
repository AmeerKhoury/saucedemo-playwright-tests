import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

/** Returns all text of a PDF file, with single spaces between the pieces. */
export async function readPdfText(data: Buffer): Promise<string> {
  const loading = getDocument({ data: new Uint8Array(data), verbosity: 0 });
  const pdf = await loading.promise;
  const pieces: string[] = [];
  for (let number = 1; number <= pdf.numPages; number++) {
    const { items } = await (await pdf.getPage(number)).getTextContent();
    pieces.push(...items.map((item) => ('str' in item ? item.str : '')));
  }
  await loading.destroy();
  return pieces.join(' ').replace(/\s+/g, ' ');
}

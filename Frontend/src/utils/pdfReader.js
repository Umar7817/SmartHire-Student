
import * as pdfjsLib from 'pdfjs-dist';

// PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export async function extractPdfText(file) {
  if (!file || file.type !== 'application/pdf') {
    throw new Error('Please select a valid PDF file.');
  }

  const arrayBuffer = await file.arrayBuffer();

  const pdf = await pdfjsLib.getDocument({
    data: new Uint8Array(arrayBuffer),
  }).promise;

  let extractedText = '';

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();

    const pageText = content.items
      .map(item => item.str)
      .join(' ');

    extractedText += pageText + '\n';
  }

  if (!extractedText.trim()) {
    throw new Error(
      'No readable text found. Please upload a text-based PDF.'
    );
  }

  return extractedText;
}

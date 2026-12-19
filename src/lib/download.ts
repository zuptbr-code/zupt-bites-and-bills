// Baixar planilha (seção 14.8): saves the .csv on the device. The mark at the start (BOM)
// makes Excel read the accents right; the Google Planilhas reads it too.

/** The file's content as it is saved: the BOM, then the text. */
export function csvBlob(text: string) {
  return new Blob(["\uFEFF", text], { type: "text/csv;charset=utf-8" });
}

/** Saves the spreadsheet with its name (on the phone, in the downloads folder). */
export function downloadCsv(name: string, text: string) {
  const url = URL.createObjectURL(csvBlob(text));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  // Give the browser time to start saving before letting the file go.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

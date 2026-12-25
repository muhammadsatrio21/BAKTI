/** Berkas teks untuk diunduh. Tanda \uFEFF di awal membuat Notepad membaca hurufnya dengan benar. */
export const createTextDownload = (text: string, filename: string) =>
  new Response(`\uFEFF${text}`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });

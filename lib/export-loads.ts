export type LoadReport = {
  title: string;
  summary: string;
  headers: string[];
  rows: (string | number)[][];
  filename: string;
};

export async function downloadReport(format: "PDF" | "Excel", report: LoadReport) {
  const { title, summary, headers, rows, filename } = report;
  if (format === "Excel") {
    const { default: write } = await import("write-excel-file/browser");
    const heading = (value: string) => ({ value, fontWeight: "bold" as const, backgroundColor: "#142238", textColor: "#FFFFFF" });
    await write([[title], [summary], headers.map(heading), ...rows], {
      sheet: "Fleet-cav", columns: [18, 16, 38, 44, 14, 14, 14, 16, 14, 14].map(width => ({ width })),
    }).toFile(filename + ".xlsx");
    return;
  }
  const [{ jsPDF }, { autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const pdf = new jsPDF({ orientation: "landscape" });
  pdf.setFontSize(14).text(title, 14, 15);
  pdf.setFontSize(10).text(summary, 14, 23);
  autoTable(pdf, {
    startY: 30, head: [headers], body: rows, styles: { fontSize: 8 },
    headStyles: { fillColor: [20, 34, 56] }, alternateRowStyles: { fillColor: [245, 247, 250] },
  });
  pdf.save(filename + ".pdf");
}

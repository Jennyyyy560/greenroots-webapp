// Data export helpers (BR E.4)
// Three formats: CSV (plain text), PDF (printable report) and Excel (.xlsx).
// columns: [{ key, label, format?: (value, row) => string }]
// The PDF and Excel libraries are imported only when the user clicks the button,
// so they are not downloaded by visitors who never export anything.

function cellText(row, col) {
  const value = row[col.key]
  return col.format ? col.format(value, row) : (value ?? '')
}

function timestamp() {
  return new Date().toISOString().slice(0, 10) // e.g. 2026-10-13
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

// ---------- CSV ----------
// Quotes every value and doubles inner quotes (RFC 4180).
// Values starting with = + - @ are prefixed with ' so spreadsheet apps
// do not run them as formulas (CSV / formula injection protection).
function csvEscape(value) {
  let text = String(value)
  if (/^[=+\-@]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

export function exportCSV(rows, columns, baseName) {
  const header = columns.map((c) => csvEscape(c.label)).join(',')
  const lines = rows.map((row) => columns.map((c) => csvEscape(cellText(row, c))).join(','))
  // A BOM (byte order mark) makes Excel open the file as UTF-8 so names like "O'Connor" display correctly
  const BOM = String.fromCharCode(0xfeff)
  const csv = BOM + [header, ...lines].join('\r\n')
  downloadBlob(
    new Blob([csv], { type: 'text/csv;charset=utf-8' }),
    `${baseName}-${timestamp()}.csv`,
  )
}

// ---------- PDF ----------
export async function exportPDF(rows, columns, baseName, title) {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])

  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' })
  doc.setFontSize(16)
  doc.setTextColor(45, 106, 79) // GreenRoots green
  doc.text(`GreenRoots Melbourne — ${title}`, 40, 40)
  doc.setFontSize(9)
  doc.setTextColor(100)
  doc.text(`Generated ${new Date().toLocaleString('en-AU')} · ${rows.length} records`, 40, 56)

  autoTable(doc, {
    startY: 70,
    head: [columns.map((c) => c.label)],
    body: rows.map((row) => columns.map((c) => String(cellText(row, c)))),
    styles: { fontSize: 8, cellPadding: 4 },
    headStyles: { fillColor: [45, 106, 79], textColor: 255 },
    alternateRowStyles: { fillColor: [233, 245, 238] },
    // Page numbers in the footer of every page
    didDrawPage: () => {
      const page = doc.internal.getNumberOfPages()
      doc.setFontSize(8)
      doc.text(
        `Page ${page}`,
        doc.internal.pageSize.getWidth() - 70,
        doc.internal.pageSize.getHeight() - 20,
      )
    },
  })

  doc.save(`${baseName}-${timestamp()}.pdf`)
}

// ---------- Excel (.xlsx) ----------
export async function exportExcel(rows, columns, baseName) {
  const { default: writeExcelFile } = await import('write-excel-file/browser')

  // Green header to match the PDF export and the site's brand colour
  const headerRow = columns.map((c) => ({
    value: c.label,
    fontWeight: 'bold',
    color: '#ffffff',
    backgroundColor: '#2d6a4f',
  }))
  const dataRows = rows.map((row) =>
    columns.map((c) => {
      const value = c.excelValue ? c.excelValue(row[c.key], row) : cellText(row, c)
      // Keep numbers as real numbers so the user can sum/sort them in Excel
      return typeof value === 'number' ? { value, type: Number } : { value: String(value) }
    }),
  )

  const blob = await writeExcelFile([headerRow, ...dataRows], {
    columns: columns.map((c) => ({ width: c.width || 18 })),
    stickyRowsCount: 1,
  }).toBlob()
  downloadBlob(blob, `${baseName}-${timestamp()}.xlsx`)
}

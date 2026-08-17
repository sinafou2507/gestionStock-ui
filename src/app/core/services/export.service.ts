import { Injectable } from '@angular/core';

export interface ExportColumn {
  key: string;
  label: string;
  transform?: (value: any) => string;
}

@Injectable({ providedIn: 'root' })
export class ExportService {

  exportToCsv(filename: string, data: any[], columns: ExportColumn[]): void {
    if (!data || data.length === 0) return;

    // BOM for UTF-8 (Excel compatibility)
    const BOM = '\uFEFF';

    // Header row
    const header = columns.map(c => this.escapeCsvValue(c.label)).join(';');

    // Data rows
    const rows = data.map(item =>
      columns.map(col => {
        const value = this.getNestedValue(item, col.key);
        const displayValue = col.transform ? col.transform(value) : (value ?? '');
        return this.escapeCsvValue(String(displayValue));
      }).join(';')
    );

    const csvContent = BOM + header + '\n' + rows.join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}_${this.getDateStamp()}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  async exportToPdf(title: string, data: any[], columns: ExportColumn[]): Promise<void> {
    if (!data || data.length === 0) return;

    const jspdfModule = await import('jspdf');
    const jsPDF = jspdfModule.default;
    const autoTableModule = await import('jspdf-autotable');

    const doc = new jsPDF('l', 'mm', 'a4');

    // Header
    doc.setFontSize(18);
    doc.setTextColor(102, 126, 234);
    doc.text('GestionStock', 14, 15);

    doc.setFontSize(14);
    doc.setTextColor(26, 26, 46);
    doc.text(title, 14, 25);

    doc.setFontSize(10);
    doc.setTextColor(107, 114, 128);
    doc.text(`Genere le ${new Date().toLocaleDateString('fr-FR')} a ${new Date().toLocaleTimeString('fr-FR')}`, 14, 32);

    // Table
    const headers = columns.map(c => c.label);
    const rows = data.map(item =>
      columns.map(col => {
        const value = this.getNestedValue(item, col.key);
        return col.transform ? col.transform(value) : String(value ?? '');
      })
    );

    (doc as any).autoTable({
      head: [headers],
      body: rows,
      startY: 38,
      styles: {
        fontSize: 9,
        cellPadding: 3,
        font: 'helvetica',
      },
      headStyles: {
        fillColor: [102, 126, 234],
        textColor: 255,
        fontStyle: 'bold',
      },
      alternateRowStyles: {
        fillColor: [245, 247, 250],
      },
      margin: { left: 14, right: 14 },
    });

    // Footer
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(156, 163, 175);
      doc.text(`Page ${i} / ${pageCount}`, doc.internal.pageSize.getWidth() - 30, doc.internal.pageSize.getHeight() - 10);
    }

    doc.save(`${title.replace(/\s+/g, '_')}_${this.getDateStamp()}.pdf`);
  }

  private escapeCsvValue(value: string): string {
    if (value.includes(';') || value.includes('"') || value.includes('\n')) {
      return '"' + value.replace(/"/g, '""') + '"';
    }
    return value;
  }

  private getNestedValue(obj: any, key: string): any {
    return key.split('.').reduce((o, k) => o?.[k], obj);
  }

  private getDateStamp(): string {
    const d = new Date();
    return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  }
}

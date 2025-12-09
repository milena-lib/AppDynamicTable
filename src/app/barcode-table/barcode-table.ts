import { Component, signal, effect, ViewChildren, QueryList, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { BarcodeService } from '../services/barcode';

interface Row {
  barcode: string;
  name: string;
  quantity: number;
}

@Component({
  selector: 'app-barcode-table',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatInputModule, FormsModule],
  templateUrl: './barcode-table.html',
  styleUrl: './barcode-table.scss'
})
export class BarcodeTable {
  displayedColumns: string[] = ['barcode', 'name', 'quantity'];

  rows = signal<Row[]>([{ barcode: '', name: '', quantity: 0 }]);
  message = signal('');

  @ViewChildren('barcodeInput') barcodeInputs!: QueryList<ElementRef<HTMLInputElement>>;

  constructor(private barcodeService: BarcodeService) {}

  addRow() {
    this.rows.update(rows => [...rows, { barcode: '', name: '', quantity: 0 }]);

    // פוקוס אחרי שהשורה מתווספת
    setTimeout(() => {
      const inputs = this.barcodeInputs?.toArray();
      inputs?.[inputs.length - 1]?.nativeElement.focus();
    }, 0);
  }

  onBarcodeInput(barcode: string, index: number) {
    if (!barcode) return;

    const isDuplicate = this.rows().some((row, i) => i !== index && row.barcode === barcode);
    if (isDuplicate) {
      this.message.set('ברקוד זה כבר קיים בטבלה');
      return;
    }

    this.barcodeService.getProductByBarcode(barcode).subscribe({
      next: (product) => {
        this.rows.update((rows: Row[]) => {
          return rows.map((row, i) =>
            i === index ? { ...row, name: product.name, quantity: product.quantity } : row
          );
        });
        this.message.set('');
        if (index === this.rows().length - 1) {
          this.addRow();
        }
      },
      error: () => {
        this.message.set('מוצר לא נמצא');
      }
    });
  }
}

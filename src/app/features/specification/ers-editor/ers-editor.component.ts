import { Component, inject, signal, input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { QuillModule } from 'ngx-quill';
import { ErsService } from '../../../core/services/ers.service';

@Component({
  selector: 'app-ers-editor',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTabsModule,
    QuillModule,
  ],
  templateUrl: './ers-editor.component.html',
  styleUrl: './ers-editor.component.css',
})
export class ErsEditorComponent implements OnInit {
  readonly projectId = input.required<string>();

  private readonly ersService = inject(ErsService);
  private readonly snackBar = inject(MatSnackBar);

  readonly isLoading = signal(true);
  readonly isSaving = signal(false);
  ersMarkdown = '';

  ngOnInit(): void {
    this.loadErs();
  }

  private loadErs(): void {
    this.isLoading.set(true);
    this.ersService.getErs(this.projectId()).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.ersMarkdown = res.data.ersMarkdown;
        }
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.snackBar.open('Error al cargar ERS', 'Cerrar', { duration: 3000 });
      },
    });
  }

  saveErs(isSync = false): void {
    this.isSaving.set(true);
    this.ersService.saveErs(this.projectId(), this.ersMarkdown).subscribe({
      next: (res) => {
        if (res.success && res.data && res.data.ersMarkdown) {
          this.ersMarkdown = res.data.ersMarkdown;
        }
        this.isSaving.set(false);
        this.snackBar.open(isSync ? 'Requisitos sincronizados correctamente' : 'ERS guardado correctamente', 'Cerrar', { duration: 3000 });
      },
      error: () => {
        this.isSaving.set(false);
        this.snackBar.open('Error al guardar ERS', 'Cerrar', { duration: 3000 });
      },
    });
  }

  syncErs(): void {
    this.saveErs(true);
  }
}

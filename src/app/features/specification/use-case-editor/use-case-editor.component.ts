import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule, MatRadioChange } from '@angular/material/radio';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';

import { RequirementService } from '../../../core/services/requirement.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import type { Requirement } from '../../../core/models';

interface DialogData {
  projectId: string;
  requirement: Requirement;
}

@Component({
  selector: 'app-use-case-editor',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatRadioModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './use-case-editor.component.html',
  styleUrl: './use-case-editor.component.css'
})
export class UseCaseEditorComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<UseCaseEditorComponent>);
  private readonly dialog = inject(MatDialog);
  private readonly requirementService = inject(RequirementService);
  private readonly snackBar = inject(MatSnackBar);
  readonly data: DialogData = inject(MAT_DIALOG_DATA);

  isLoading = false;
  currentCeremony: 'ALTA' | 'BAJA' = 'BAJA';
  form!: FormGroup;

  ngOnInit(): void {
    const req = this.data.requirement;
    this.currentCeremony = req.nivelCeremonia || 'BAJA';
    this.initForm(req.detallesCasoUso || {});
  }

  initForm(datos: any): void {
    if (this.currentCeremony === 'BAJA') {
      this.form = this.fb.group({
        id: [datos.id || ''],
        nombre: [datos.nombre || '', Validators.required],
        objetivo: [datos.objetivo || '', Validators.required],
        actorPrincipal: [datos.actorPrincipal || '', Validators.required],
        actoresSecundarios: [datos.actoresSecundarios || ''],
        precondicion: [datos.precondicion || ''],
        flujoBasico: [datos.flujoBasico || '', Validators.required],
        postcondicion: [datos.postcondicion || ''],
        excepciones: [datos.excepciones || '']
      });
    } else {
      this.form = this.fb.group({
        identificacion: [datos.identificacion || ''],
        proposito: [datos.proposito || '', Validators.required],
        disparador: [datos.disparador || ''],
        precondiciones: [datos.precondiciones || ''],
        garantiasMinimas: [datos.garantiasMinimas || ''],
        garantiasExito: [datos.garantiasExito || ''],
        flujoPrincipal: [datos.flujoPrincipal || '', Validators.required],
        flujosAlternativos: [datos.flujosAlternativos || ''],
        excepciones: [datos.excepciones || ''],
        reglasNegocio: [datos.reglasNegocio || ''],
        requisitosEspeciales: [datos.requisitosEspeciales || ''],
        notasComentarios: [datos.notasComentarios || ''],
        historialCambios: [datos.historialCambios || '']
      });
    }
  }

  onCeremonyChange(event: MatRadioChange): void {
    const newCeremony = event.value;
    
    // Si el formulario actual tiene campos con datos (esta sucio)
    if (this.form.dirty) {
      const dialogRef = this.dialog.open(ConfirmDialogComponent, {
        width: '450px',
        data: {
          title: 'Cambio de Nivel de Ceremonia',
          message: 'Estas seguro de cambiar el tipo de especificacion? Algunos campos podrian no coincidir o perderse.',
          confirmText: 'Cambiar',
          color: 'warn'
        }
      });

      dialogRef.afterClosed().subscribe(confirmed => {
        if (confirmed) {
          this.currentCeremony = newCeremony;
          this.initForm({});
        } else {
          // Revert radio button
          event.source.checked = false;
          this.currentCeremony = this.currentCeremony; // Keeps UI sync hopefully or need trick
        }
      });
    } else {
      this.currentCeremony = newCeremony;
      this.initForm({});
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    
    const requestData = {
      tipo: this.data.requirement.tipo,
      descripcion: this.data.requirement.descripcion,
      prioridad: this.data.requirement.prioridad,
      costoEstimado: this.data.requirement.costoEstimado,
      solicitanteId: this.data.requirement.solicitante.id,
      asignadoAId: this.data.requirement.asignadoA?.id,
      nivelCeremonia: this.currentCeremony,
      detallesCasoUso: this.form.value
    };

    (this.requirementService.updateRequirement(this.data.projectId, this.data.requirement.id, requestData) as any).subscribe({
      next: () => {
        this.isLoading = false;
        this.snackBar.open('Caso de uso guardado correctamente', 'Cerrar', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: () => {
        this.isLoading = false;
        this.snackBar.open('Error al guardar el caso de uso', 'Cerrar', { duration: 3000 });
      }
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}

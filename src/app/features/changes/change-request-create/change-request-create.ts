import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ChangeRequestService, ChangeRequestRequest, ImpactMatrixResponse } from '../../../core/services/change-request.service';
import { RequirementService } from '../../../core/services/requirement.service';
import { Requirement } from '../../../core/models/requirement.model';

@Component({
  selector: 'app-change-request-create',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MatIconModule],
  templateUrl: './change-request-create.html',
  styleUrls: ['./change-request-create.css']
})
export class ChangeRequestCreateComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private location = inject(Location);
  private crService = inject(ChangeRequestService);
  private reqService = inject(RequirementService);

  projectId = signal<string>('');
  requirementId = signal<string>('');
  requirement = signal<Requirement | null>(null);
  
  // Form State
  textoPropuesto = signal<string>('');
  justificacion = signal<string>('');
  
  // Effort State
  esfuerzoNumero = signal<number | null>(null);
  esfuerzoUnidad = signal<'Dias' | 'Horas'>('Dias');
  
  // Impact State
  impactMatrix = signal<ImpactMatrixResponse | null>(null);
  isLoadingImpact = signal<boolean>(false);
  isSubmitting = signal<boolean>(false);

  ngOnInit() {
    const pId = this.route.snapshot.paramMap.get('projectId');
    const rId = this.route.snapshot.paramMap.get('requirementId');
    if (pId && rId) {
      this.projectId.set(pId);
      this.requirementId.set(rId);
      this.loadRequirement();
    }
  }

  loadRequirement() {
    this.reqService.getRequirement(this.projectId(), this.requirementId()).subscribe({
      next: (res: any) => {
        this.requirement.set(res.data);
        this.textoPropuesto.set(res.data.descripcion);
        this.loadImpactMatrix();
      }
    });
  }

  loadImpactMatrix() {
    this.isLoadingImpact.set(true);
    this.crService.getImpactMatrix(this.projectId(), this.requirementId()).subscribe({
      next: (res) => {
        this.impactMatrix.set(res.data);
        this.isLoadingImpact.set(false);
      },
      error: () => this.isLoadingImpact.set(false)
    });
  }

  submit() {
    if (!this.textoPropuesto() || !this.justificacion()) {
      alert("Por favor complete todos los campos.");
      return;
    }
    
    this.isSubmitting.set(true);
    let esfuerzoFinal = '';
    if (this.esfuerzoNumero() != null) {
      esfuerzoFinal = `${this.esfuerzoNumero()} ${this.esfuerzoUnidad()}`;
    }

    // Simulate user 1 (Jefe Proyecto) or current user
    const solicitanteId = '11111111-1111-1111-1111-111111111111';

    const req: ChangeRequestRequest = {
      requisitoId: this.requirementId(),
      solicitanteId: solicitanteId,
      textoPropuesto: this.textoPropuesto(),
      justificacion: this.justificacion(),
      esfuerzoEstimado: esfuerzoFinal || undefined,
    };

    this.crService.createChangeRequest(this.projectId(), this.requirementId(), req).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        alert("Enviado al comité (CCCS) correctamente.");
        // Navegamos al history o simplemente regresamos
        this.goBack();
      },
      error: () => this.isSubmitting.set(false)
    });
  }

  goBack(): void {
    this.router.navigate(['/projects', this.projectId()], { queryParams: { tab: 'changes' } });
  }
}

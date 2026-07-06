import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { RequirementService } from '../../../core/services/requirement.service';
import { Requirement } from '../../../core/models/requirement.model';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-change-request-select',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule, MatButtonModule],
  templateUrl: './change-request-select.html',
  styleUrls: ['./change-request-select.css']
})
export class ChangeRequestSelectComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private reqService = inject(RequirementService);

  projectId = signal<string>('');
  requirements = signal<Requirement[]>([]);
  isLoading = signal<boolean>(true);

  ngOnInit() {
    const pId = this.route.snapshot.paramMap.get('projectId');
    if (pId) {
      this.projectId.set(pId);
      this.loadRequirements();
    }
  }

  loadRequirements() {
    this.isLoading.set(true);
    this.reqService.getRequirements(this.projectId()).subscribe({
      next: (res: any) => {
        // Asumiendo que res.data.content o res.data
        const reqs = res.data?.content || res.data || [];
        this.requirements.set(reqs);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  selectRequirement(req: Requirement) {
    if (req.estado === 'APROBADO' || req.estado === 'VALIDADO') {
      const isSure = confirm(`El requisito ${req.codigo} se encuentra en estado ${req.estado}. ¿Estás seguro de que deseas someterlo a una solicitud de cambio?`);
      if (!isSure) {
        return;
      }
    }
    this.router.navigate(['/projects', this.projectId(), 'requirements', req.id, 'change-requests', 'new']);
  }

  goBack(): void {
    this.router.navigate(['/projects', this.projectId()], { queryParams: { tab: 'changes' } });
  }
}

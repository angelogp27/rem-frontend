import { Component, inject, signal, OnInit, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { RequirementService } from '../../../core/services/requirement.service';
import { Requirement } from '../../../core/models/requirement.model';
import { ChangeRequestService, RequisitoVersionResponse } from '../../../core/services/change-request.service';
import { diff_match_patch as DiffMatchPatch } from 'diff-match-patch';

@Component({
  selector: 'app-change-history',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './change-history.html',
  styleUrls: ['./change-history.css'],
  encapsulation: ViewEncapsulation.None
})
export class ChangeHistoryComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private reqService = inject(RequirementService);
  private crService = inject(ChangeRequestService);
  private sanitizer = inject(DomSanitizer);

  projectId = signal<string>('');
  requirementId = signal<string>('');
  requirement = signal<Requirement | null>(null);
  
  versions = signal<RequisitoVersionResponse[]>([]);
  
  selectedVersionId = signal<string>('v3'); // Default to latest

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
        this.loadHistory();
      }
    });
  }

  loadHistory() {
    this.crService.getHistory(this.projectId(), this.requirementId()).subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          const sorted = res.data.sort((a: any, b: any) => new Date(b.fechaCreacion).getTime() - new Date(a.fechaCreacion).getTime());
          
          // Sintetizar versión inicial para que siempre haya historial, incluso si recién se creó
          const req = this.requirement();
          if (req) {
            const initialVersion: RequisitoVersionResponse = {
              id: 'initial',
              requisitoId: req.id,
              version: 'v0.1',
              snapshotJson: JSON.stringify({ texto_nuevo: req.descripcion, texto_anterior: '' }),
              changeRequestJustificacion: 'Registro Inicial',
              changeRequestEstado: 'LÍNEA BASE',
              creadoPorNombre: req.asignadoA?.username || 'Sistema',
              fechaCreacion: typeof req.fechaCreacion === 'string' ? req.fechaCreacion : new Date(req.fechaCreacion).toISOString()
            };
            sorted.push(initialVersion);
          }
          
          this.crService.getChangeRequests(this.projectId()).subscribe({
            next: (crRes: any) => {
              if (crRes.success && crRes.data) {
                const reqCRs = crRes.data.content.filter((cr: any) => 
                  cr.requisitoId === this.requirementId() && 
                  (cr.estado === 'PROPUESTO' || cr.estado === 'ANALIZADO')
                );
                
                reqCRs.forEach((cr: any) => {
                  const req = this.requirement();
                  const snapJson = JSON.stringify({
                    texto_anterior: req?.descripcion || '',
                    texto_nuevo: cr.textoPropuesto || ''
                  });
                  sorted.unshift({
                    id: cr.id,
                    requisitoId: cr.requisitoId,
                    version: 'Pendiente',
                    snapshotJson: snapJson,
                    changeRequestJustificacion: cr.justificacion,
                    changeRequestEstado: cr.estado,
                    creadoPorNombre: cr.solicitante?.username || 'Usuario',
                    fechaCreacion: cr.fechaCreacion
                  });
                });
              }
              this.versions.set(sorted);
              if (sorted.length > 0) {
                this.selectedVersionId.set(sorted[0].id);
              }
            },
            error: () => {
              this.versions.set(sorted);
              if (sorted.length > 0) {
                this.selectedVersionId.set(sorted[0].id);
              }
            }
          });
        }
      }
    });
  }

  selectVersion(id: string) {
    this.selectedVersionId.set(id);
  }
  
  getPropuestoTexto(): string {
    const v = this.versions().find(v => v.id === this.selectedVersionId());
    if (!v || !v.snapshotJson) return '';
    try {
      const sanitized = v.snapshotJson.replace(/\n/g, '\\n').replace(/\r/g, '');
      const snap = JSON.parse(sanitized);
      return snap.texto_anterior || snap.descripcion_anterior || '';
    } catch {
      // Fallback para JSON malformado generado manualmente en el backend
      const match = v.snapshotJson.match(/"texto_anterior":\s*"(.*?)"(?:,\s*"texto_nuevo"|})/s);
      if (match) return match[1].replace(/\\n/g, '\n').replace(/\\"/g, '"');
      return '';
    }
  }
  
  getActualTexto(): string {
    const v = this.versions().find(v => v.id === this.selectedVersionId());
    if (!v || !v.snapshotJson) return '';
    try {
      const sanitized = v.snapshotJson.replace(/\n/g, '\\n').replace(/\r/g, '');
      const snap = JSON.parse(sanitized);
      return snap.texto_nuevo || snap.descripcion || '';
    } catch { 
      const match = v.snapshotJson.match(/"texto_nuevo":\s*"(.*?)"(?:})/s);
      if (match) return match[1].replace(/\\n/g, '\n').replace(/\\"/g, '"');
      return v.snapshotJson; 
    }
  }

  getDiffHtml(oldText: string, newText: string, mode: 'old' | 'new'): SafeHtml {
    if (!oldText && !newText) return this.sanitizer.bypassSecurityTrustHtml('');
    const dmp = new DiffMatchPatch();
    const diffs = dmp.diff_main(oldText, newText);
    dmp.diff_cleanupSemantic(diffs);

    let html = '';
    for (const [op, text] of diffs) {
      if (mode === 'old') {
        if (op === -1) html += `<span class="highlight-removed">${this.escapeHtml(text)}</span>`;
        else if (op === 0) html += this.escapeHtml(text);
      } else {
        if (op === 1) html += `<span class="highlight-added">${this.escapeHtml(text)}</span>`;
        else if (op === 0) html += this.escapeHtml(text);
      }
    }
    return this.sanitizer.bypassSecurityTrustHtml(html || '&nbsp;');
  }

  private escapeHtml(text: string): string {
    return text.replace(/&/g, '&amp;')
               .replace(/</g, '&lt;')
               .replace(/>/g, '&gt;')
               .replace(/"/g, '&quot;')
               .replace(/'/g, '&#039;');
  }

  goBack(): void {
    const from = this.route.snapshot.queryParamMap.get('from');
    if (from === 'capture') {
      this.router.navigate(['/projects', this.projectId()], { queryParams: { tab: 'capture' } });
    } else {
      this.router.navigate(['/projects', this.projectId()], { queryParams: { tab: 'changes' } });
    }
  }
}

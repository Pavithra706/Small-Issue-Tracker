import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';

import { Issue } from '../../models/issue.model';
import { IssueService } from '../../services/issue.service';

@Component({
  selector: 'app-issue-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule],
  template: `
    <a mat-stroked-button routerLink="/">← Back</a>
    <h2>Issue Detail</h2>
    <mat-card *ngIf="issue() as i">
      <mat-card-content>
        <pre>{{ i | json }}</pre>
      </mat-card-content>
    </mat-card>
  `,
})
export class IssueDetailComponent {
  private route = inject(ActivatedRoute);
  private svc = inject(IssueService);

  issue = signal<Issue | null>(null);

  ngOnInit(){
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.get(id).subscribe(res => this.issue.set(res));
  }
}
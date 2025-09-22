import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

import { IssueCreate, IssuePriority, IssueStatus, IssueUpdate } from '../../models/issue.model';
import { IssueService } from '../../services/issue.service';

@Component({
  selector: 'app-issue-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <a routerLink="/">← Back</a>
    <h2>{{ isEdit ? 'Edit' : 'Create' }} Issue</h2>

    <form (ngSubmit)="submit()" #f="ngForm" class="form">
      <mat-form-field appearance="outline">
        <mat-label>Title</mat-label>
        <input matInput name="title" [(ngModel)]="model.title" required />
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Description</mat-label>
        <textarea matInput name="description" [(ngModel)]="model.description"></textarea>
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Status</mat-label>
        <mat-select name="status" [(ngModel)]="model.status">
          <mat-option value="open">Open</mat-option>
          <mat-option value="in_progress">In Progress</mat-option>
          <mat-option value="resolved">Resolved</mat-option>
          <mat-option value="closed">Closed</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Priority</mat-label>
        <mat-select name="priority" [(ngModel)]="model.priority">
          <mat-option value="low">Low</mat-option>
          <mat-option value="medium">Medium</mat-option>
          <mat-option value="high">High</mat-option>
          <mat-option value="critical">Critical</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Assignee</mat-label>
        <input matInput name="assignee" [(ngModel)]="model.assignee" />
      </mat-form-field>

      <div class="actions">
        <button mat-raised-button color="primary" type="submit">{{ isEdit ? 'Update' : 'Create' }}</button>
      </div>
    </form>
  `,
  styles: [`
    .form { display: grid; gap: 16px; max-width: 600px; }
    .actions { margin-top: 8px; }
  `]
})
export class IssueFormComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private svc = inject(IssueService);

  isEdit = false;

  model: IssueCreate | IssueUpdate = {
    title: '',
    description: '',
    status: 'open' as IssueStatus,
    priority: 'medium' as IssuePriority,
    assignee: ''
  };

  ngOnInit(){
    const id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!id;
    if(this.isEdit && id){
      this.svc.get(Number(id)).subscribe(i => {
        this.model = {
          title: i.title,
          description: i.description,
          status: i.status,
          priority: i.priority,
          assignee: i.assignee ?? ''
        };
      });
    }
  }

  submit(){
    if(this.isEdit){
      const id = Number(this.route.snapshot.paramMap.get('id'));
      this.svc.update(id, this.model as IssueUpdate).subscribe(() => this.router.navigate(['/']));
    } else {
      this.svc.create(this.model as IssueCreate).subscribe(() => this.router.navigate(['/']));
    }
  }
}
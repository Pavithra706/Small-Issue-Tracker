import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';

import { IssueService } from '../../services/issue.service';
import { Issue } from '../../models/issue.model';

@Component({
  selector: 'app-issues-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatTableModule,
    MatIconModule,
  ],
  template: `
    <div class="toolbar">
      <mat-form-field appearance="outline">
        <mat-label>Search title</mat-label>
        <input matInput [(ngModel)]="search" (ngModelChange)="onSearchChange()" />
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Status</mat-label>
        <mat-select [(ngModel)]="status" (selectionChange)="reload()">
          <mat-option value="">All</mat-option>
          <mat-option value="open">Open</mat-option>
          <mat-option value="in_progress">In Progress</mat-option>
          <mat-option value="resolved">Resolved</mat-option>
          <mat-option value="closed">Closed</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Priority</mat-label>
        <mat-select [(ngModel)]="priority" (selectionChange)="reload()">
          <mat-option value="">All</mat-option>
          <mat-option value="low">Low</mat-option>
          <mat-option value="medium">Medium</mat-option>
          <mat-option value="high">High</mat-option>
          <mat-option value="critical">Critical</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Assignee</mat-label>
        <input matInput [(ngModel)]="assignee" (keyup.enter)="reload()" />
      </mat-form-field>

      <button mat-raised-button color="primary" (click)="goCreate()">
        <mat-icon>add</mat-icon>
        Create
      </button>
    </div>

    <table mat-table [dataSource]="issues()" class="mat-elevation-z2">
      <ng-container matColumnDef="id">
        <th mat-header-cell *matHeaderCellDef>Id</th>
        <td mat-cell *matCellDef="let i">{{ i.id }}</td>
      </ng-container>

      <ng-container matColumnDef="title">
        <th mat-header-cell *matHeaderCellDef>Title</th>
        <td mat-cell *matCellDef="let i">{{ i.title }}</td>
      </ng-container>

      <ng-container matColumnDef="status">
        <th mat-header-cell *matHeaderCellDef>Status</th>
        <td mat-cell *matCellDef="let i">{{ i.status }}</td>
      </ng-container>

      <ng-container matColumnDef="priority">
        <th mat-header-cell *matHeaderCellDef>
          Priority
          <button mat-icon-button color="primary" (click)="toggleSort('priority')">
            <mat-icon>swap_vert</mat-icon>
          </button>
        </th>
        <td mat-cell *matCellDef="let i">{{ i.priority }}</td>
      </ng-container>

      <ng-container matColumnDef="assignee">
        <th mat-header-cell *matHeaderCellDef>Assignee</th>
        <td mat-cell *matCellDef="let i">{{ i.assignee || '-' }}</td>
      </ng-container>

      <ng-container matColumnDef="updatedAt">
        <th mat-header-cell *matHeaderCellDef>
          Updated
          <button mat-icon-button color="primary" (click)="toggleSort('updatedAt')">
            <mat-icon>swap_vert</mat-icon>
          </button>
        </th>
        <td mat-cell *matCellDef="let i">{{ i.updatedAt | date:'short' }}</td>
      </ng-container>

      <ng-container matColumnDef="actions">
        <th mat-header-cell *matHeaderCellDef>Actions</th>
        <td mat-cell *matCellDef="let i">
          <button mat-button color="primary" (click)="edit(i, $event)">Edit</button>
          <button mat-button color="accent" (click)="open(i)">Open</button>
          <button mat-button color="warn" (click)="remove(i, $event)">Delete</button>
        </td>
      </ng-container>

      <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
      <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
    </table>

    <div class="pager">
      <button mat-stroked-button (click)="prevPage()" [disabled]="page<=1">Prev</button>
      <span>Page {{ page }} — Total: {{ total() }}</span>
      <button mat-stroked-button (click)="nextPage()">Next</button>
    </div>
  `,
  styles: [`
    .toolbar { display: flex; gap: 12px; margin: 16px 0; align-items: center; flex-wrap: wrap; }
    table { width: 100%; margin-top: 12px; }
    .pager { display: flex; gap: 12px; align-items: center; margin: 16px 0; }
  `]
})
export class IssuesListComponent {
  private svc = inject(IssueService);
  private router = inject(Router);

  issues = signal<Issue[]>([]);
  total = signal<number>(0);
  displayedColumns = ['id','title','status','priority','assignee','updatedAt','actions'];

  search = '';
  status = '';
  priority = '';
  assignee = '';
  sort_by: 'priority' | 'updatedAt' = 'updatedAt';
  sort_dir: 'asc' | 'desc' = 'desc';
  page = 1;
  pageSize = 10;
  debounceTimer?: any;

  ngOnInit(){ this.reload(); }

  onSearchChange(){
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => this.reload(), 400);
  }

  toggleSort(by: 'priority' | 'updatedAt'){
    if(this.sort_by === by){ this.sort_dir = this.sort_dir === 'asc' ? 'desc' : 'asc'; }
    else { this.sort_by = by; this.sort_dir = 'desc'; }
    this.reload();
  }

  reload(){
    this.svc.list({
      search: this.search || undefined,
      status: this.status || undefined,
      priority: this.priority || undefined,
      assignee: this.assignee || undefined,
      sort_by: this.sort_by,
      sort_dir: this.sort_dir,
      page: this.page,
      pageSize: this.pageSize,
    }).subscribe(res => { this.issues.set(res.items); this.total.set(res.total); });
  }

  prevPage(){ if(this.page>1){ this.page--; this.reload(); } }
  nextPage(){ this.page++; this.reload(); }

  goCreate(){ this.router.navigate(['/issues/new']); }
  open(i: Issue){ this.router.navigate(['/issues', i.id]); }
  edit(i: Issue, e: Event){ e.stopPropagation(); this.router.navigate(['/issues', i.id, 'edit']); }
  remove(i: Issue, e: Event){
    e.stopPropagation();
    const ok = confirm(`Delete issue #${i.id} - ${i.title}?`);
    if(!ok) return;
    this.svc.delete(i.id).subscribe(() => this.reload());
  }
}
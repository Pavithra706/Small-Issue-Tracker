import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Issue, IssueCreate, IssueUpdate } from '../models/issue.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class IssueService {
  private baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  list(options: {
    search?: string;
    status?: string;
    priority?: string;
    assignee?: string;
    sort_by?: 'priority' | 'updatedAt';
    sort_dir?: 'asc' | 'desc';
    page?: number;
    pageSize?: number;
  } = {}): Observable<{ items: Issue[]; total: number }> {
    let params = new HttpParams();
    for (const [k, v] of Object.entries(options)) {
      if (v !== undefined && v !== null && v !== '') {
        params = params.set(k, String(v));
      }
    }
    return new Observable(observer => {
      this.http.get<Issue[]>(`${this.baseUrl}/issues`, { params, observe: 'response' }).subscribe({
        next: res => {
          const items = res.body ?? [];
          const total = Number(res.headers.get('X-Total-Count') ?? items.length);
          observer.next({ items, total });
          observer.complete();
        },
        error: err => observer.error(err)
      });
    });
  }

  get(id: number): Observable<Issue> {
    return this.http.get<Issue>(`${this.baseUrl}/issues/${id}`);
  }

  create(payload: IssueCreate): Observable<Issue> {
    return this.http.post<Issue>(`${this.baseUrl}/issues`, payload);
  }

  update(id: number, payload: IssueUpdate): Observable<Issue> {
    return this.http.put<Issue>(`${this.baseUrl}/issues/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/issues/${id}`);
  }
}
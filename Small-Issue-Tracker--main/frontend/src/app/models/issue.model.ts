export type IssueStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type IssuePriority = 'low' | 'medium' | 'high' | 'critical';

export interface Issue {
  id: number;
  title: string;
  description?: string;
  status: IssueStatus;
  priority: IssuePriority;
  assignee?: string | null;
  createdAt: string; // ISO date
  updatedAt: string; // ISO date
}

export interface IssueCreate {
  title: string;
  description?: string;
  status: IssueStatus;
  priority: IssuePriority;
  assignee?: string | null;
}

export interface IssueUpdate {
  title?: string;
  description?: string;
  status?: IssueStatus;
  priority?: IssuePriority;
  assignee?: string | null;
}
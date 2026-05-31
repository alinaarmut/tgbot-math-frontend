import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface ExerciseItem {
  id: number;
  topic: string;
  class: number;
  objKey: string;
  answer: string;
  params: string; // comma-separated
  exType: string;
}

@Injectable({ providedIn: 'root' })
export class ExercisesService {
  constructor(
    private http: HttpClient,
    private auth: AuthService,
  ) {}

  private headers(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` });
  }

  getAll(): Observable<ExerciseItem[]> {
    return this.http.get<ExerciseItem[]>('/api/exercises', { headers: this.headers() });
  }

  create(body: Omit<ExerciseItem, 'id'>): Observable<{ id: number }> {
    return this.http.post<{ id: number }>('/api/exercises', body, { headers: this.headers() });
  }

  update(id: number, body: Omit<ExerciseItem, 'id'>): Observable<void> {
    return this.http.put<void>(`/api/exercises/${id}`, body, { headers: this.headers() });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`/api/exercises/${id}`, { headers: this.headers() });
  }
}

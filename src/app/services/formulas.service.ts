import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface FormulaItem {
  id: number;
  description: string;
  topic: string;
  class: number;
}

@Injectable({ providedIn: 'root' })
export class FormulasService {
  constructor(
    private http: HttpClient,
    private auth: AuthService,
  ) {}

  private headers(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` });
  }

  getAll(): Observable<FormulaItem[]> {
    return this.http.get<FormulaItem[]>(`${environment.apiUrl}/api/formulas`, { headers: this.headers() });
  }

  create(body: Omit<FormulaItem, 'id'>): Observable<{ id: number }> {
    return this.http.post<{ id: number }>(`${environment.apiUrl}/api/formulas`, body, { headers: this.headers() });
  }

  update(id: number, body: Omit<FormulaItem, 'id'>): Observable<void> {
    return this.http.put<void>(`${environment.apiUrl}/api/formulas/${id}`, body, { headers: this.headers() });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/api/formulas/${id}`, { headers: this.headers() });
  }
}

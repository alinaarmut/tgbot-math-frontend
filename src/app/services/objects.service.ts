import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface ObjectItem {
  id: number;
  description: string;
  topic: string;
  class: number;
  key: string;
  keyUrl: string;
}

@Injectable({ providedIn: 'root' })
export class ObjectsService {
  constructor(
    private http: HttpClient,
    private auth: AuthService,
  ) {}

  private headers(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` });
  }

  getObjects(): Observable<ObjectItem[]> {
    return this.http.get<ObjectItem[]>(`${environment.apiUrl}/api/objects`, { headers: this.headers() });
  }

  create(body: { key: string; topic: string; class: number }): Observable<{ id: number }> {
    return this.http.post<{ id: number }>(`${environment.apiUrl}/api/objects`, body, { headers: this.headers() });
  }

  update(id: number, body: { key: string; topic: string; class: number }): Observable<void> {
    return this.http.put<void>(`${environment.apiUrl}/api/objects/${id}`, body, { headers: this.headers() });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/api/objects/${id}`, { headers: this.headers() });
  }
}

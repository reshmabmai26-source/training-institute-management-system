import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ListQuery, PageResponse, Trainer, TrainerRequest } from '../models';
import { ALL_ITEMS, toHttpParams } from './http-params.util';

@Injectable({ providedIn: 'root' })
export class TrainerService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/trainers`;

  list(query: ListQuery = {}): Observable<PageResponse<Trainer>> {
    return this.http.get<PageResponse<Trainer>>(this.url, { params: toHttpParams(query) });
  }

  all(activeOnly = false): Observable<Trainer[]> {
    return this.list({ size: ALL_ITEMS, sort: 'fullName', active: activeOnly ? true : null }).pipe(map((p) => p.content));
  }

  get(id: number): Observable<Trainer> {
    return this.http.get<Trainer>(`${this.url}/${id}`);
  }

  create(body: TrainerRequest): Observable<Trainer> {
    return this.http.post<Trainer>(this.url, body);
  }

  update(id: number, body: TrainerRequest): Observable<Trainer> {
    return this.http.put<Trainer>(`${this.url}/${id}`, body);
  }

  setActive(id: number, active: boolean): Observable<Trainer> {
    return this.http.patch<Trainer>(`${this.url}/${id}/status`, { active });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

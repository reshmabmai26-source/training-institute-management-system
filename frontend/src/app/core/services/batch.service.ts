import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AttendanceEntry, Batch, BatchRequest, BatchSummary, Enrolment, ListQuery, PageResponse } from '../models';
import { ALL_ITEMS, toHttpParams } from './http-params.util';

@Injectable({ providedIn: 'root' })
export class BatchService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/batches`;

  list(query: ListQuery = {}): Observable<PageResponse<Batch>> {
    return this.http.get<PageResponse<Batch>>(this.url, { params: toHttpParams(query) });
  }

  all(query: ListQuery = {}): Observable<Batch[]> {
    return this.list({ size: ALL_ITEMS, sort: 'startDate', ...query }).pipe(map((p) => p.content));
  }

  get(id: number): Observable<Batch> {
    return this.http.get<Batch>(`${this.url}/${id}`);
  }

  create(body: BatchRequest): Observable<Batch> {
    return this.http.post<Batch>(this.url, body);
  }

  update(id: number, body: BatchRequest): Observable<Batch> {
    return this.http.put<Batch>(`${this.url}/${id}`, body);
  }

  cancel(id: number): Observable<Batch> {
    return this.http.patch<Batch>(`${this.url}/${id}/cancel`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  roster(id: number): Observable<Enrolment[]> {
    return this.http.get<Enrolment[]>(`${this.url}/${id}/roster`);
  }

  summary(id: number): Observable<BatchSummary> {
    return this.http.get<BatchSummary>(`${this.url}/${id}/summary`);
  }

  attendance(id: number): Observable<Enrolment[]> {
    return this.http.get<Enrolment[]>(`${this.url}/${id}/attendance`);
  }

  updateAttendance(id: number, entries: AttendanceEntry[]): Observable<Enrolment[]> {
    return this.http.put<Enrolment[]>(`${this.url}/${id}/attendance`, { entries });
  }
}

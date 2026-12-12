import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ListQuery, PageResponse, Student, StudentRequest, StudentStatus } from '../models';
import { ALL_ITEMS, toHttpParams } from './http-params.util';

@Injectable({ providedIn: 'root' })
export class StudentService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/students`;

  list(query: ListQuery = {}): Observable<PageResponse<Student>> {
    return this.http.get<PageResponse<Student>>(this.url, { params: toHttpParams(query) });
  }

  all(status: StudentStatus | null = null): Observable<Student[]> {
    return this.list({ size: ALL_ITEMS, sort: 'fullName', status }).pipe(map((p) => p.content));
  }

  get(id: number): Observable<Student> {
    return this.http.get<Student>(`${this.url}/${id}`);
  }

  create(body: StudentRequest): Observable<Student> {
    return this.http.post<Student>(this.url, body);
  }

  update(id: number, body: StudentRequest): Observable<Student> {
    return this.http.put<Student>(`${this.url}/${id}`, body);
  }

  updateStatus(id: number, status: StudentStatus): Observable<Student> {
    return this.http.patch<Student>(`${this.url}/${id}/status`, { status });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

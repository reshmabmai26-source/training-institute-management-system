import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Enrolment, EnrolmentRequest, ListQuery, PageResponse } from '../models';
import { toHttpParams } from './http-params.util';

@Injectable({ providedIn: 'root' })
export class EnrolmentService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/enrolments`;

  list(query: ListQuery = {}): Observable<PageResponse<Enrolment>> {
    return this.http.get<PageResponse<Enrolment>>(this.url, { params: toHttpParams(query) });
  }

  get(id: number): Observable<Enrolment> {
    return this.http.get<Enrolment>(`${this.url}/${id}`);
  }

  create(body: EnrolmentRequest): Observable<Enrolment> {
    return this.http.post<Enrolment>(this.url, body);
  }

  update(id: number, body: EnrolmentRequest): Observable<Enrolment> {
    return this.http.put<Enrolment>(`${this.url}/${id}`, body);
  }

  withdraw(id: number): Observable<Enrolment> {
    return this.http.patch<Enrolment>(`${this.url}/${id}/withdraw`, {});
  }

  updateAttendance(id: number, attendancePercentage: number): Observable<Enrolment> {
    return this.http.patch<Enrolment>(`${this.url}/${id}/attendance`, { attendancePercentage });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

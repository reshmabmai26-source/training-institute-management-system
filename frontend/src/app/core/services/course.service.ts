import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Course, CourseRequest, ListQuery, PageResponse } from '../models';
import { ALL_ITEMS, toHttpParams } from './http-params.util';

@Injectable({ providedIn: 'root' })
export class CourseService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/courses`;

  list(query: ListQuery = {}): Observable<PageResponse<Course>> {
    return this.http.get<PageResponse<Course>>(this.url, { params: toHttpParams(query) });
  }

  /** Every course (optionally only active ones), for dropdowns. */
  all(activeOnly = false): Observable<Course[]> {
    return this.list({ size: ALL_ITEMS, sort: 'title', active: activeOnly ? true : null }).pipe(map((p) => p.content));
  }

  get(id: number): Observable<Course> {
    return this.http.get<Course>(`${this.url}/${id}`);
  }

  create(body: CourseRequest): Observable<Course> {
    return this.http.post<Course>(this.url, body);
  }

  update(id: number, body: CourseRequest): Observable<Course> {
    return this.http.put<Course>(`${this.url}/${id}`, body);
  }

  setActive(id: number, active: boolean): Observable<Course> {
    return this.http.patch<Course>(`${this.url}/${id}/status`, { active });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

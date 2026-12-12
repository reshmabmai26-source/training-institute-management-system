import { HttpParams } from '@angular/common/http';
import { ListQuery } from '../models';

/** Converts a query object into HttpParams, skipping empty values. */
export function toHttpParams(query: ListQuery = {}): HttpParams {
  let params = new HttpParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      params = params.set(key, String(value));
    }
  });
  return params;
}

/** Page size used when a full list is needed for dropdowns. */
export const ALL_ITEMS = 500;

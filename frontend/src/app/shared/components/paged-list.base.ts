import { DestroyRef, Directive, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { ListQuery, PageResponse } from '../../core/models';
import { errorMessage } from '../../core/validators/app-validators';

/**
 * Shared state and behaviour for server-side paginated, searchable lists.
 * Subclasses implement {@link fetch} and optionally {@link filters}.
 */
@Directive()
export abstract class PagedListBase<T> {
  protected readonly destroyRef = inject(DestroyRef);

  readonly items = signal<T[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly page = signal(0);
  readonly size = signal(10);
  readonly totalPages = signal(0);
  readonly totalElements = signal(0);
  readonly search = signal('');

  private readonly searchInput = new Subject<string>();
  private request?: Subscription;

  constructor() {
    this.searchInput.pipe(debounceTime(350), distinctUntilChanged(), takeUntilDestroyed()).subscribe((term) => {
      this.search.set(term);
      this.page.set(0);
      this.load();
    });
  }

  protected abstract fetch(query: ListQuery): Observable<PageResponse<T>>;

  /** Extra filter parameters added to every request. */
  protected filters(): ListQuery {
    return {};
  }

  onSearch(term: string): void {
    this.searchInput.next(term.trim());
  }

  applyFilters(): void {
    this.page.set(0);
    this.load();
  }

  goToPage(page: number): void {
    this.page.set(page);
    this.load();
  }

  load(): void {
    this.request?.unsubscribe();
    this.loading.set(true);
    this.error.set(null);
    this.request = this.fetch({ search: this.search(), page: this.page(), size: this.size(), ...this.filters() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          // If the current page became empty (e.g. after a delete), step back one page.
          if (res.content.length === 0 && res.page > 0) {
            this.page.set(res.page - 1);
            this.load();
            return;
          }
          this.items.set(res.content);
          this.totalPages.set(res.totalPages);
          this.totalElements.set(res.totalElements);
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set(errorMessage(err));
          this.loading.set(false);
        },
      });
  }
}

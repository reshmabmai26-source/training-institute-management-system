import { Component, computed, input, output } from '@angular/core';

/** Compact pager used under every table. */
@Component({
  selector: 'app-pagination',
  template: `
    <div class="table-footer">
      <div class="small text-muted">
        @if (totalElements() > 0) {
          Showing <strong>{{ from() }}</strong>–<strong>{{ to() }}</strong> of <strong>{{ totalElements() }}</strong>
        } @else {
          No records
        }
      </div>
      @if (totalPages() > 1) {
        <nav aria-label="Pagination">
          <ul class="pagination pagination-sm m-0">
            <li class="page-item" [class.disabled]="page() === 0">
              <button class="page-link" type="button" (click)="go(page() - 1)" aria-label="Previous"><i class="bi bi-chevron-left"></i></button>
            </li>
            @for (p of pages(); track p) {
              <li class="page-item" [class.active]="p === page()">
                <button class="page-link" type="button" (click)="go(p)">{{ p + 1 }}</button>
              </li>
            }
            <li class="page-item" [class.disabled]="page() >= totalPages() - 1">
              <button class="page-link" type="button" (click)="go(page() + 1)" aria-label="Next"><i class="bi bi-chevron-right"></i></button>
            </li>
          </ul>
        </nav>
      }
    </div>
  `,
  styles: [`
    .page-link { color: var(--tim-purple-600); border-color: var(--tim-border); min-width: 34px; text-align: center; }
    .page-item.active .page-link { background: var(--tim-purple-600); border-color: var(--tim-purple-600); color: #fff; }
  `],
})
export class PaginationComponent {
  readonly page = input(0);
  readonly size = input(10);
  readonly totalPages = input(0);
  readonly totalElements = input(0);
  readonly pageChange = output<number>();

  readonly from = computed(() => this.page() * this.size() + 1);
  readonly to = computed(() => Math.min((this.page() + 1) * this.size(), this.totalElements()));
  readonly pages = computed(() => {
    const total = this.totalPages();
    const start = Math.max(0, Math.min(this.page() - 2, total - 5));
    return Array.from({ length: Math.min(5, total) }, (_, i) => start + i);
  });

  go(p: number): void {
    if (p >= 0 && p < this.totalPages() && p !== this.page()) {
      this.pageChange.emit(p);
    }
  }
}

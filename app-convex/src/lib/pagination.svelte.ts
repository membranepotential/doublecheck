import { useConvexClient } from 'convex-svelte';
import type {
  FunctionArgs,
  FunctionReference,
  PaginationOptions,
  PaginationResult,
} from 'convex/server';

type PaginatedQuery<T> = FunctionReference<
  'query',
  'public',
  { paginationOpts: PaginationOptions },
  PaginationResult<T>
>;

type PaginatedQueryArgs<T> = Omit<
  FunctionArgs<PaginatedQuery<T>>,
  'paginationOpts'
>;

export class PaginatedCollection<T> {
  private client = useConvexClient();

  private query: PaginatedQuery<T>;
  private args: PaginatedQueryArgs<T>;
  private itemsPerPage: number;

  private numPages = $state(0);
  private pages: PaginationResult<T>[] = $state([]);
  private subscriptions: (() => void)[] = [];

  constructor(
    query: PaginatedQuery<T>,
    args: PaginatedQueryArgs<T>,
    itemsPerPage: number,
  ) {
    this.query = query;
    this.args = args;
    this.itemsPerPage = itemsPerPage;
  }

  get items(): T[] {
    return this.pages.flatMap(({ page }) => page);
  }

  get isLoading(): boolean {
    return this.numPages !== this.pages.length;
  }

  get isDone(): boolean {
    return this.lastPage ? this.lastPage.isDone : false;
  }

  get length(): number {
    return this.items.length;
  }

  async loadMore(): Promise<PaginationResult<T> | null> {
    if (this.isDone) {
      return null;
    }

    const cursor = this.lastPage?.continueCursor || null;
    if (this.numPages > 0 && !cursor) {
      return null;
    }

    const idx = this.numPages++;

    return new Promise<PaginationResult<T>>((resolve, reject) => {
      const subscription = this.client.onUpdate(
        this.query,
        {
          ...this.args,
          paginationOpts: { numItems: this.itemsPerPage, cursor },
        },
        (result) => {
          this.pages[idx] = result;
          resolve(result);
        },
        (error) => {
          console.error('Error loading sessions:', error);
          this.numPages--;
          reject(error);
        },
      );
      this.subscriptions.push(subscription);
    });
  }

  unsubscribe() {
    for (const unsub of this.subscriptions) {
      unsub();
    }

    this.numPages = 0;
    this.pages = [];
    this.subscriptions = [];
  }

  private get lastPage(): PaginationResult<T> | null {
    if (this.numPages === 0 || this.pages.length < this.numPages) {
      return null;
    }
    return this.pages[this.numPages - 1];
  }
}

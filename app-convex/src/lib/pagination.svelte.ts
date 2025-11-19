import type { ConvexClient } from 'convex/browser';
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
  private client: ConvexClient;
  private query: PaginatedQuery<T>;
  private args: PaginatedQueryArgs<T>;
  private itemsPerPage: number;

  private numPages: number = 0;
  private pages: PaginationResult<T>[] = $state([]);
  private subscriptions: (() => void)[] = [];

  constructor(
    client: ConvexClient,
    query: PaginatedQuery<T>,
    args: PaginatedQueryArgs<T>,
    itemsPerPage: number,
  ) {
    this.client = client;
    this.query = query;
    this.args = args;
    this.itemsPerPage = itemsPerPage;
  }

  get items(): T[] {
    return this.pages.flatMap(({ page }) => page);
  }

  get isDone(): boolean {
    return this.lastPage ? this.lastPage.isDone : false;
  }

  get length(): number {
    return this.items.length;
  }

  loadMore() {
    if (this.isDone) {
      return;
    }

    const cursor = this.lastPage?.continueCursor || null;
    if (this.numPages > 0 && !cursor) {
      return;
    }

    const idx = this.numPages++;
    const subscription = this.client.onUpdate(
      this.query,
      {
        ...this.args,
        paginationOpts: { numItems: this.itemsPerPage, cursor },
      },
      (result) => {
        this.pages[idx] = result;
      },
      (error) => {
        console.error('Error loading sessions:', error);
      },
    );
    this.subscriptions.push(subscription);
  }

  unsubscribe() {
    for (const unsub of this.subscriptions) {
      unsub();
    }

    this.numPages = 0;
    this.pages = [];
    this.subscriptions = [];
  }

  private get lastPage() {
    return this.pages[this.numPages - 1];
  }
}

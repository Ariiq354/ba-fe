import type { MaybeRefOrGetter, WatchSource } from "vue";
import { PAGE_SIZE } from "~/constants";
import { useApi } from "./fetch";
import { usePaginatedRefresh } from "./pagination";

interface PaginatedResponse {
  total: number | string;
  data: unknown[];
}

interface UsePaginatedListOptions<TQuery extends Record<string, unknown>> {
  key: MaybeRefOrGetter<string>;
  query?: MaybeRefOrGetter<TQuery>;
  filters?: WatchSource[];
  limit?: number;
  enabled?: MaybeRefOrGetter<boolean>;
}

export function usePaginatedList<
  TResponse extends PaginatedResponse,
  TQuery extends Record<string, unknown> = Record<string, unknown>,
>(path: string, options: UsePaginatedListOptions<TQuery>) {
  const { key, query, filters = [], limit = PAGE_SIZE, enabled } = options;
  const page = shallowRef(1);

  if (filters.length) {
    watch(
      filters,
      () => {
        page.value = 1;
      },
      { flush: "sync" },
    );
  }

  const resolvedQuery = computed(() => ({
    page: page.value,
    limit,
    ...(query ? toValue(query) : undefined),
  }));

  const isEnabled = enabled === undefined ? undefined : computed(() => toValue(enabled));

  const { data, status, error, refresh, clear } = useApi<TResponse>(path, {
    key: computed(() => toValue(key)),
    query: resolvedQuery,
    ...(isEnabled ? { enabled: isEnabled, watch: [isEnabled, resolvedQuery] } : {}),
  });

  const total = computed(() => Number(data.value?.total) || 0);
  const refreshList = usePaginatedRefresh({ page, total, error, limit, refresh });

  return {
    page,
    limit,
    data,
    status,
    error,
    total,
    refresh,
    refreshList,
    clear,
  };
}

import { NO_FILTERS, type Filters } from './recordsLogic';

const CLASSES = ['A', 'B', 'C', 'D'];

/** `?search=lab&department=icu&class=B` -> filters. An unknown class is ignored. */
export function filtersFromUrl(params: URLSearchParams): Filters {
  const wasteClass = params.get('class') ?? '';
  return {
    search: params.get('search')?.trim() ?? NO_FILTERS.search,
    departmentId: params.get('department') ?? NO_FILTERS.departmentId,
    wasteClass: CLASSES.includes(wasteClass) ? wasteClass : NO_FILTERS.wasteClass,
  };
}

/** Writes the filters into a copy of the URL parameters. Empty filters are removed; other parameters stay. */
export function filtersToUrl(params: URLSearchParams, { search, departmentId, wasteClass }: Filters) {
  const next = new URLSearchParams(params);
  const values = { search: search.trim(), department: departmentId, class: wasteClass };
  for (const [key, value] of Object.entries(values)) {
    if (value) next.set(key, value);
    else next.delete(key);
  }
  return next;
}

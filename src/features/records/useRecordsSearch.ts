import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import type { Filters } from './recordsLogic';
import { searchRecords, selectRecords } from './recordsSlice';
import { filtersFromUrl, filtersToUrl } from './recordsUrl';

const DEBOUNCE_MS = 300;

/**
 * Data flow: input -> (debounce) -> URL -> request -> store -> table.
 * The URL is the only source of the applied filters, so refresh, Back and shared links work.
 */
export function useRecordsSearch() {
  const dispatch = useDispatch<ThunkDispatch<unknown, unknown, UnknownAction>>();
  const [params, setParams] = useSearchParams();
  const { search, departmentId, wasteClass } = filtersFromUrl(params);

  // The input shows `text` at once; the URL gets it when typing pauses.
  const [text, setText] = useState(search);
  const [sentSearch, setSentSearch] = useState(search);
  const [seenSearch, setSeenSearch] = useState(search);
  if (search !== seenSearch) {
    setSeenSearch(search);
    // The URL was changed by something else, for example the Back button: show its text.
    if (search !== sentSearch) {
      setSentSearch(search);
      setText(search);
    }
  }

  useEffect(() => {
    if (text.trim() === search) return;
    const timer = setTimeout(() => {
      setSentSearch(text.trim());
      // `replace`: typing must not fill the browser history.
      setParams((current) => filtersToUrl(current, { search: text, departmentId, wasteClass }), { replace: true });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [text, search, departmentId, wasteClass, setParams]);

  // New filters or leaving the page cancel the previous request.
  useEffect(() => {
    const request = dispatch(searchRecords({ search, departmentId, wasteClass }));
    return () => request.abort();
  }, [dispatch, search, departmentId, wasteClass]);

  const filters = useMemo(() => ({ search: text, departmentId, wasteClass }), [text, departmentId, wasteClass]);

  const onChange = useCallback(
    (next: Filters) => {
      setText(next.search);
      if (next.departmentId === departmentId && next.wasteClass === wasteClass) return;
      // A list choice is final, so there is nothing to wait for.
      setSentSearch(next.search.trim());
      setParams((current) => filtersToUrl(current, next));
    },
    [departmentId, wasteClass, setParams],
  );

  const { items, status, error } = useSelector(selectRecords);
  const query = {
    data: items,
    error,
    isFetching: status === 'loading',
    refetch: () => dispatch(searchRecords({ search, departmentId, wasteClass })),
  };
  return { filters, onChange, query };
}

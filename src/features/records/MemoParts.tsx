import { memo } from 'react';
import { RecordRow, RecordsFilters, RecordsHeader, RecordsSummary } from './RecordsParts';

/** Memoized versions: they skip rendering while their props keep the same identity. */
export const MemoRow = memo(RecordRow);
export const MemoFilters = memo(RecordsFilters);
export const MemoHeader = memo(RecordsHeader);
export const MemoSummary = memo(RecordsSummary);

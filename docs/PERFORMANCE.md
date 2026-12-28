# Performance study (Assignment 2)

The **Records** page shows 5,000 synthetic waste records with search, filters, sorting and row selection.
Three variants are built from the same source. Row markup and data are identical in all of them.

| Variant | Build | What it contains |
|---|---|---|
| initial | `vite build --mode initial` | No memoization, all rows in the DOM, all pages in one bundle |
| memo | `vite build --mode memo` | Adds memoization and lazy pages. No virtualization |
| optimized | `vite build` | Adds virtualization with react-window |

In a variant build, `File.<mode>.tsx` replaces `File.tsx` (see `vite.config.ts`).
The initial variant was written for this study, with typical mistakes left in on purpose.

## Bottlenecks found

| Problem in the initial variant | Evidence |
|---|---|
| Selecting one row renders every row | 5,000 `RecordRow` renders, 1 needed |
| Filtering, sorting and totals run on every render | They run again even when only the selection changes |
| All rows are in the DOM | 55,082 elements |
| Charts are downloaded on the login page | 252.9 kB gzip entry file |

## Techniques

| Technique | Where |
|---|---|
| `React.memo` | `MemoParts.tsx`: row, filters, header, totals |
| `useMemo` | `useRecordsTable.ts`: sorted list, filtered list, totals |
| `useCallback` | `useRecordsTable.ts`: `onSort`, `onToggle` |
| `useDeferredValue` | `useRecordsTable.ts`: the input updates before the list |
| Virtualization | `RecordsPage.tsx`: `List` from react-window |
| `React.lazy` | `index.ts` of dashboard, forecasts and records |
| `Suspense` | `app/Layout.tsx`: the menu stays usable while a page loads |

**A mistake found by profiling.** At first, selecting one row still rendered all 17 visible rows. react-window creates a
new `style` object on every render, which defeated `React.memo`. Moving `style` to a wrapper reduced this to 1 row.

## Results

Production builds, headless Chrome, no CPU throttling, median of 3 runs.

| Metric | initial | memo | optimized | Change, initial to optimized |
|---|---|---|---|---|
| Open page: main thread busy, ms | 1915 | 1687 | 155 | -91.9% |
| Type one letter: input to next paint, ms | 744 | 72 | 24 | -96.8% |
| Sort by weight: input to next paint, ms | 1912 | 1768 | 48 | -97.5% |
| Select one row: input to next paint, ms | 760 | 56 | 32 | -95.8% |
| DOM elements | 55,082 | 55,084 | 289 | -99.5% |
| JS heap, MB | 23.4 | 23.4 | 8.1 | -65.4% |

`RecordRow` renders, counted in profiling builds:

| Action | initial | memo | optimized |
|---|---|---|---|
| Open page | 5,000 | 5,000 | 17 |
| Type one letter | 5,000 | 0 | 0 |
| Sort by weight | 5,000 | 4,999 | 17 |
| Select one row | 5,000 | 1 | 1 |

Loading of the login page (Lighthouse, median of 5 runs):

| Metric | initial | optimized | Change |
|---|---|---|---|
| Entry JavaScript, kB gzip | 252.9 | 133.1 | -47.4% |
| Transferred, kB | 406 | 289 | -28.8% |
| Unused JavaScript, kB | 258 | 151 | -41.5% |
| FCP and LCP, ms | 759 | 759 | 0% |
| TBT, ms | 210 | 120 | Not conclusive: runs range 25-505 and 17-221 |
| Performance score | 96 | 99 | Not conclusive: runs range 87-100 and 96-100 |

## Interpretation

- **Virtualization had the greatest overall impact.** It is the only step that greatly improves opening the page and sorting.
- **Memoization alone is enough for selection and typing**, because most rows keep the same props. It barely helps
  sorting: every row gets a new position, so every row renders again.
- **Lazy loading does not speed up the table.** It reduces the first download. The chart library (105.6 kB gzip) now loads
  with the dashboard or forecasts, so a user who signs in to the dashboard still downloads it.

## Trade-offs

- More code: a hook, memoized components, an adapter and one more dependency. The Records chunk is 7.9 kB gzip.
- Browser search (Ctrl+F) finds only the rows in the DOM. The page has its own search instead.
- Virtualization needs a fixed row height. `aria-rowcount` and `aria-rowindex` tell assistive tools the real table size.
- Memoization keeps the sorted and filtered arrays in memory. This is small next to the DOM savings.
- The first visit to a lazy page needs one more request. Small pages (tasks, settings, profile) stayed in the main bundle
  during this study (commit `e7386c5`); they became lazy later.

## Limits of the measurements

- One computer, local server and few runs. Exact numbers will differ elsewhere.
- The letter typed is `d`, which matches every record. This is the best case for memoization.
- The mock API (about 161 kB gzip) is downloaded in both variants. It dilutes the loading gain and would not exist in production.
- The memo step was added before virtualization, so its separate contribution depends on that order.

## Repeat the study

```bash
npm run build:study
npm run measure:renders
npm run measure:runtime
npm run measure:lighthouse
```

Raw results and Lighthouse reports are in `docs/performance/`. Bundle maps: `dist-initial/stats.html` and `dist/stats.html`.

For React DevTools Profiler, open a profiling build and record the same actions:

```bash
npx vite preview --outDir dist-initial-profile --port 4001
npx vite preview --outDir dist-profile --port 4002
```

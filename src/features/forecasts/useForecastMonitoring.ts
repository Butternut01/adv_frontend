import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useGetDepartmentsQuery } from '@/shared/api/baseApi';
import { ALERT_HORIZON } from '@/shared/config';
import { forecastsApi } from './forecastsApi';

/** Loads every department's forecast in the background, so alerts work on any page. */
export function useForecastMonitoring() {
  const dispatch = useDispatch<ThunkDispatch<unknown, unknown, UnknownAction>>();
  const { data: departments } = useGetDepartmentsQuery();

  useEffect(() => {
    const requests = departments?.map(({ id }) =>
      dispatch(forecastsApi.endpoints.getForecast.initiate({ departmentId: id, horizon: ALERT_HORIZON })),
    );
    return () => requests?.forEach((request) => request.unsubscribe());
  }, [departments, dispatch]);
}

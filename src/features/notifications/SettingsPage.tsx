import { useDispatch, useSelector } from 'react-redux';
import { useGetDepartmentsQuery } from '@/shared/api/baseApi';
import { AsyncView, Card } from '@/shared/ui';
import { DEFAULT_THRESHOLD, selectThresholds, thresholdChanged } from './notificationsSlice';

export function SettingsPage() {
  const departments = useGetDepartmentsQuery();
  const thresholds = useSelector(selectThresholds);
  const dispatch = useDispatch();
  return (
    <>
      <h1>Settings</h1>
      <AsyncView query={departments}>
        {(list) => (
          <Card title="Alert thresholds (kg per day)">
            <p className="muted">You are notified when a forecast goes above the limit. Valid changes are saved in this browser.</p>
            <div className="form">
              {list.map((d) => (
                <label key={d.id}>{d.name}
                  <input
                    type="number"
                    min={1}
                    required
                    defaultValue={thresholds[d.id] ?? DEFAULT_THRESHOLD}
                    onChange={(e) => {
                      const value = e.target.valueAsNumber;
                      if (value >= 1) dispatch(thresholdChanged({ departmentId: d.id, value }));
                    }}
                  />
                </label>
              ))}
            </div>
          </Card>
        )}
      </AsyncView>
    </>
  );
}

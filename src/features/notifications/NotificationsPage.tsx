import { useDispatch, useSelector } from 'react-redux';
import { taskRequested } from '@/shared/events';
import { kg, shortDate } from '@/shared/lib/format';
import { Card } from '@/shared/ui';
import { selectAlerts, type Alert } from './notificationsSlice';

function AlertCard({ alert, onCreateTask }: { alert: Alert; onCreateTask: () => void }) {
  return (
    <Card>
      <div className="alert">
        <div>
          <strong>⚠ {alert.departmentName}: threshold will be exceeded</strong>
          <p className="muted">
            Peak of {kg(alert.predicted)} expected on {shortDate(alert.date)} (limit {kg(alert.threshold)}).
          </p>
          {alert.request === 'failed' && <p className="error-text" role="alert">The task was not created. Try again.</p>}
        </div>
        {alert.request === 'done' ? (
          <span>✓ Task created</span>
        ) : (
          <button className="primary" disabled={alert.request === 'pending'} onClick={onCreateTask}>
            {alert.request === 'pending' ? 'Creating…' : 'Create task'}
          </button>
        )}
      </div>
    </Card>
  );
}

export function NotificationsPage() {
  const alerts = useSelector(selectAlerts);
  const dispatch = useDispatch();
  const requestTask = (alert: Alert) =>
    dispatch(
      taskRequested({
        sourceId: alert.id,
        departmentId: alert.departmentId,
        dueDate: alert.date,
        title: `Extra pickup: ${kg(alert.predicted)} expected`,
      }),
    );
  return (
    <>
      <h1>Notifications</h1>
      <div className="stack">
        {alerts.length === 0 && <Card><p className="muted">No loaded forecast exceeds its threshold.</p></Card>}
        {alerts.map((alert) => (
          <AlertCard key={alert.id} alert={alert} onCreateTask={() => requestTask(alert)} />
        ))}
      </div>
    </>
  );
}

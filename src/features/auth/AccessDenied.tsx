import { Link } from 'react-router-dom';
import { Card } from '@/shared/ui';

/** Shown in place of a page that the user's role may not open. The address in the browser does not change. */
export function AccessDenied() {
  return (
    <>
      <h1>Access denied</h1>
      <Card>
        <p role="alert">Your role does not allow you to open this page.</p>
        <Link to="/">Go to the dashboard</Link>
      </Card>
    </>
  );
}

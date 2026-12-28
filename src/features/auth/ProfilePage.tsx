import { useSelector } from 'react-redux';
import { Card } from '@/shared/ui';
import { selectUser } from './authSlice';

const roleNames = { admin: 'Administrator', manager: 'Manager', head: 'Regular user (department head)' };

export function ProfilePage() {
  const user = useSelector(selectUser);
  if (!user) return null;
  return (
    <>
      <h1>Profile</h1>
      <Card>
        <dl>
          <dt>Name</dt><dd>{user.name}</dd>
          <dt>Username</dt><dd>{user.username}</dd>
          <dt>Role</dt><dd>{roleNames[user.role]}</dd>
        </dl>
      </Card>
    </>
  );
}

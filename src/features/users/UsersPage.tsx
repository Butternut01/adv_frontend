import { AsyncView, Card } from '@/shared/ui';
import { useGetUsersQuery } from './usersApi';

const roleNames = { admin: 'Administrator', manager: 'Manager', head: 'Regular user (department head)' };

export function UsersPage() {
  const query = useGetUsersQuery();
  return (
    <>
      <h1>Users</h1>
      <AsyncView query={query}>
        {(users) => (
          <Card title="Accounts and roles">
            <table>
              <thead><tr><th>Name</th><th>Username</th><th>Role</th></tr></thead>
              <tbody>
                {users.map((u) => <tr key={u.id}><td>{u.name}</td><td>{u.username}</td><td>{roleNames[u.role]}</td></tr>)}
              </tbody>
            </table>
          </Card>
        )}
      </AsyncView>
    </>
  );
}

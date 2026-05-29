import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { fetchUsers } from '../api/users';
import { isAdmin } from '../utils/roles';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('name');
  const user = useSelector((state) => state.auth.user);

  if (!isAdmin(user?.role)) return <Navigate to="/" replace />;

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await fetchUsers(user.orgId);
        if (response.success) {
          setUsers(response.data);
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    if (user) loadUsers();
  }, [user]);

  const sortedUsers = [...users].sort((a, b) => a[sortBy].localeCompare(b[sortBy]));

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1>Users</h1>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th onClick={() => setSortBy('name')} style={{ border: '1px solid #ccc', padding: '8px', cursor: 'pointer' }}>Name</th>
            <th onClick={() => setSortBy('email')} style={{ border: '1px solid #ccc', padding: '8px', cursor: 'pointer' }}>Email</th>
            <th onClick={() => setSortBy('role')} style={{ border: '1px solid #ccc', padding: '8px', cursor: 'pointer' }}>Role</th>
            <th onClick={() => setSortBy('orgId')} style={{ border: '1px solid #ccc', padding: '8px', cursor: 'pointer' }}>Organization Id</th>
          </tr>
        </thead>
        <tbody>
          {sortedUsers.map((u) => (
            <tr key={u.id}>
              <td style={{ border: '1px solid #ccc', padding: '8px' }}>{u.name}</td>
              <td style={{ border: '1px solid #ccc', padding: '8px' }}>{u.email}</td>
              <td style={{ border: '1px solid #ccc', padding: '8px' }}>{u.role}</td>
              <td style={{ border: '1px solid #ccc', padding: '8px' }}>{u.orgId}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Users;
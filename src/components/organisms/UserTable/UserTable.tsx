import { Badge, Button, Text, VisuallyHidden } from '../../atoms';
import type { User } from '../../../types/domain';
import { ROLE_LABELS } from '../roles';
import { DataTable } from '../DataTable/DataTable';
import type { DataTableColumn } from '../DataTable/DataTable';
import styles from './UserTable.module.css';

export type UserTableProps = {
  users: User[];
  /** Says what the table lists. */
  caption?: string;
  /** Called when an account is switched on or off. */
  onSetActive: (userId: string, active: boolean) => void;
  className?: string;
};

/**
 * The administrator's list of accounts, built on `DataTable` so it is a real
 * table with a real caption and proper headings. Accounts are deactivated
 * rather than deleted, which is what an audit trail needs and what the
 * prototype demonstrates.
 */
export function UserTable({
  users,
  caption = 'User accounts',
  onSetActive,
  className,
}: UserTableProps) {
  const columns: DataTableColumn<User>[] = [
    {
      key: 'name',
      header: 'Name',
      rowHeader: true,
      sortValue: user => user.name,
      render: user => user.name,
    },
    {
      key: 'role',
      header: 'Role',
      sortValue: user => ROLE_LABELS[user.role],
      render: user => ROLE_LABELS[user.role],
    },
    {
      key: 'email',
      header: 'Email address',
      sortValue: user => user.email,
      render: user => (
        <Text as="span" size="sm" mono>
          {user.email}
        </Text>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: user => (user.active ? 'Active' : 'Deactivated'),
      render: user =>
        user.active ? (
          <Badge tone="success" icon="tick">
            Active
          </Badge>
        ) : (
          <Badge tone="neutral" icon="cross">
            Deactivated
          </Badge>
        ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'end',
      render: user => (
        <Button
          variant={user.active ? 'secondary' : 'primary'}
          icon={user.active ? 'cross' : 'tick'}
          className={styles.action}
          onClick={() => onSetActive(user.id, !user.active)}
        >
          {user.active ? 'Deactivate' : 'Activate'}
          <VisuallyHidden>{` ${user.name}`}</VisuallyHidden>
        </Button>
      ),
    },
  ];

  return (
    <DataTable
      caption={caption}
      columns={columns}
      rows={users}
      getRowKey={user => user.id}
      defaultSort={{ key: 'name', direction: 'ascending' }}
      emptyTitle="No accounts match those filters"
      emptyDescription="Clear the filters and the full list of accounts will come back."
      className={className}
    />
  );
}

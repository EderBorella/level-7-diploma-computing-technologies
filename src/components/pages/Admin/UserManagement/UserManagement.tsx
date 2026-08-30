import { useState } from 'react';
import { Annotation, Button, Heading, Select, Text } from '../../../atoms';
import { Alert, ConfirmDialog, SearchField, StatCard } from '../../../molecules';
import { ROLE_LABELS, ROLE_ORDER, UserTable } from '../../../organisms';
import { useStore } from '../../../../store/storeContext';
import type { Role } from '../../../../types/domain';
import styles from './UserManagement.module.css';

type RoleFilter = Role | 'all';

/** What the administrator has been asked to do, held while it is confirmed. */
type Pending = { userId: string; name: string; active: boolean };

/**
 * The accounts that can sign in, and how one is switched off (SR-18).
 *
 * Accounts are deactivated, never deleted, that is what an audit trail needs,
 * and it is why the table offers Deactivate rather than Delete. Switching an
 * account off is confirmed first, so it cannot happen by a stray click.
 */
export function UserManagement() {
  const { state, dispatch } = useStore();
  const [role, setRole] = useState<RoleFilter>('all');
  const [query, setQuery] = useState('');
  const [pending, setPending] = useState<Pending | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const roleOptions = [
    { value: 'all', label: 'Every role' },
    ...ROLE_ORDER.map(candidate => ({ value: candidate, label: ROLE_LABELS[candidate] })),
  ];

  const needle = query.trim().toLowerCase();
  const users = state.users.filter(user => {
    if (role !== 'all' && user.role !== role) return false;
    if (!needle) return true;
    return `${user.name} ${user.email}`.toLowerCase().includes(needle);
  });

  const active = state.users.filter(user => user.active).length;
  const deactivated = state.users.length - active;

  const confirm = () => {
    if (!pending) return;
    dispatch({ type: 'set-user-active', userId: pending.userId, active: pending.active });
    setDone(
      pending.active
        ? `Account activated, ${pending.name} can sign in again.`
        : `Account deactivated, ${pending.name} can no longer sign in.`,
    );
    setPending(null);
  };

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <Heading level={1}>Users</Heading>
        <Text as="p" tone="muted">
          Everyone who can sign in, the role each of them holds, and whether the account is still
          open.
        </Text>
      </div>

      <div className={styles.stats}>
        <StatCard headingLevel={2} label="Accounts" value={String(state.users.length)} unit="in total" icon="users" />
        <StatCard headingLevel={2} label="Active" value={String(active)} unit="can sign in" icon="tick" />
        <StatCard headingLevel={2} label="Deactivated" value={String(deactivated)} unit="cannot sign in" icon="cross" />
      </div>

      {done ? (
        <Alert tone="success" title={done} headingLevel={2} onDismiss={() => setDone(null)} />
      ) : null}

      <div className={styles.filters}>
        <SearchField
          id="users-search"
          label="Search accounts"
          hint="Search by name or by email address."
          className={styles.search}
          value={query}
          onValueChange={setQuery}
          onSearch={setQuery}
          buttonLabel="Search"
        />
        <Select
          id="users-role"
          label="Filter by role"
          className={styles.roleFilter}
          value={role}
          options={roleOptions}
          onChange={event => setRole(event.target.value as RoleFilter)}
        />
      </div>

      <div className={styles.panel}>
        <UserTable
          caption={role === 'all' ? 'User accounts' : `${ROLE_LABELS[role]} accounts`}
          users={users}
          onSetActive={(userId, nextActive) => {
            const user = state.users.find(candidate => candidate.id === userId);
            setPending({ userId, name: user?.name ?? 'this account', active: nextActive });
          }}
        />
        <Annotation block>
          Nothing is authenticated in the prototype. Deactivating an account changes the record
          here so the administrator journey can be walked end to end.
        </Annotation>
      </div>

      <ConfirmDialog
        open={pending !== null}
        tone={pending && !pending.active ? 'danger' : 'default'}
        title={
          pending && !pending.active
            ? `Deactivate ${pending.name}?`
            : `Activate ${pending?.name ?? 'this account'}?`
        }
        description={
          pending && !pending.active
            ? 'They will no longer be able to sign in. The account is kept, so the record of what they did survives.'
            : 'They will be able to sign in again, with the role already held against the account.'
        }
        confirmLabel={pending && !pending.active ? 'Deactivate the account' : 'Activate the account'}
        cancelLabel="Cancel"
        onConfirm={confirm}
        onCancel={() => setPending(null)}
      />

      <div className={styles.panel}>
        <Heading level={2} size="lg">
          Account records
        </Heading>
        <Text as="p" size="sm" tone="muted">
          A prototype control. It does nothing here; in a working system it would produce a CSV of
          the accounts currently shown.
        </Text>
        <div>
          <Button variant="secondary" icon="download" onClick={() => {}}>
            Download the account list (prototype control: does nothing)
          </Button>
        </div>
      </div>
    </div>
  );
}

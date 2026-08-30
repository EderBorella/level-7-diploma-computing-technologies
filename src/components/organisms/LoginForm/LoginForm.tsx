import { useState, type FormEvent } from 'react';
import { Button, Heading, Icon, Radio, Text, TextInput } from '../../atoms';
import { FormField } from '../../molecules';
import type { Role, User } from '../../../types/domain';
import { ROLE_LABELS, ROLE_ORDER } from '../roles';
import styles from './LoginForm.module.css';

/**
 * A stand-in value so the field looks like the real thing. It is never sent
 * anywhere, never compared against anything and never stored.
 */
const DUMMY_PASSWORD = 'prototype';

export type LoginFormProps = {
  /** The whole user list. The five flagged `isDemoLogin` are the ones offered. */
  users: User[];
  /** Called with the chosen demo user's id. */
  onSignIn: (userId: string, role: Role) => void;
  /** Which role starts chosen. */
  defaultRole?: Role;
  className?: string;
};

/**
 * The way into the prototype. There is no authentication here and there is
 * not meant to be: you pick a role, and the walkthrough signs you in as the
 * demo user for it. The password field exists because the screen would be
 * dishonest without one: it is a prop, and the note beneath says so in
 * plain words rather than burying it in a tooltip.
 */
export function LoginForm({ users, onSignIn, defaultRole = 'admin', className }: LoginFormProps) {
  const [role, setRole] = useState<Role>(defaultRole);

  const demoUsers = users.filter(user => user.isDemoLogin);
  const userFor = (wanted: Role) => demoUsers.find(user => user.role === wanted);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const user = userFor(role);
    if (user) onSignIn(user.id, role);
  };

  return (
    <form className={[styles.form, className].filter(Boolean).join(' ')} onSubmit={submit}>
      <Heading level={1} size="2xl">
        Sign in
      </Heading>

      <Text as="p" tone="muted">
        Choose the role you would like to look around as. Each one opens a different
        set of screens.
      </Text>

      <FormField id="login-role" label="Sign in as" variant="group" className={styles.roles}>
        {ROLE_ORDER.map(option => {
          const user = userFor(option);
          return (
            <Radio
              key={option}
              id={`login-role-${option}`}
              name="login-role"
              label={ROLE_LABELS[option]}
              hint={user ? user.name : undefined}
              value={option}
              checked={role === option}
              onChange={() => setRole(option)}
            />
          );
        })}
      </FormField>

      <TextInput
        id="login-password"
        label="Password"
        type="password"
        autoComplete="off"
        defaultValue={DUMMY_PASSWORD}
        hint="Already filled in. Nothing checks it."
        className={styles.password}
      />

      <div className={styles.note}>
        <Icon name="alert" size="md" />
        <Text as="p">
          Demonstration only. No credentials are checked and no password is stored.
        </Text>
      </div>

      <Button type="submit" icon="user" fullWidth>
        Sign in
      </Button>
    </form>
  );
}

import { useNavigate } from 'react-router-dom';
import { LoginForm } from '../../organisms';
import { AuthTemplate } from '../../templates';
import { useStore } from '../../../store/storeContext';
import { roleLandingPath } from '../../../routes/roleRoutes';
import type { Role } from '../../../types/domain';

/**
 * The way into the prototype. Choosing a role signs you in as the demo user
 * flagged for it in the seed and drops you on that role's landing screen.
 * Nothing is authenticated and nothing is stored: the note on the form says
 * so in plain words.
 */
export function Login() {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();

  const signIn = (userId: string, role: Role) => {
    dispatch({ type: 'login', userId });
    navigate(roleLandingPath[role]);
  };

  return (
    <AuthTemplate>
      <LoginForm users={state.users} onSignIn={signIn} />
    </AuthTemplate>
  );
}

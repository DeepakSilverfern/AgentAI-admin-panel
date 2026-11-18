import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginForm } from './login-form';

const replace = vi.fn();
const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace, refresh }) }));

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText('Email'), 'admin@marinacrest.test');
  await userEvent.type(screen.getByLabelText('Password'), 'secret-password');
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
}

describe('LoginForm', () => {
  afterEach(() => vi.restoreAllMocks());

  it('signs in and goes to the requested page', async () => {
    const fetchMock = vi.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify({ user: {} }), { status: 200 }));
    render(<LoginForm next="/approvals" />);
    await fillAndSubmit();
    expect(fetchMock).toHaveBeenCalledWith('/api/auth/login', expect.objectContaining({ method: 'POST' }));
    expect(replace).toHaveBeenCalledWith('/approvals');
  });

  it('shows the refusal for a resident account', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ error: { code: 'ROLE_NOT_ALLOWED', message: 'This account can’t use the admin panel. Residents sign in to the Resident app.' } }), { status: 403 }),
    );
    render(<LoginForm next="/" />);
    await fillAndSubmit();
    expect(await screen.findByRole('alert')).toHaveTextContent('This account can’t use the admin panel');
  });
});

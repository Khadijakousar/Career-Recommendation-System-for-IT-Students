import { afterEach, expect, test, vi } from 'vitest';
import { createAccountEmailSender } from '../src/modules/auth/account-email.js';

const config = {
  apiKey: 'test-only-brevo-key',
  from: 'sender@example.test',
  clientUrl: 'https://careers.example.test',
};

afterEach(() => vi.unstubAllGlobals());

test.each([
  ['signup', '/complete-signup'],
  ['verify', '/verify-email'],
  ['reset', '/reset-password'],
])(
  'sends %s over Brevo with a direct fragment-only link',
  async (purpose, path) => {
    const fetchEmail = vi.fn(async () => new Response('{}', { status: 201 }));
    vi.stubGlobal('fetch', fetchEmail);

    await createAccountEmailSender(config)(
      'student@example.test',
      'a'.repeat(64),
      purpose,
    );

    const [endpoint, options] = fetchEmail.mock.calls[0];
    const body = JSON.parse(options.body);
    const link = `${config.clientUrl}${path}#token=${'a'.repeat(64)}`;
    expect(endpoint).toBe('https://api.brevo.com/v3/smtp/email');
    expect(options).toMatchObject({
      method: 'POST',
      redirect: 'error',
      headers: { 'api-key': config.apiKey, 'Content-Type': 'application/json' },
    });
    expect(body.sender).toEqual({ email: config.from, name: 'Career Roadmap' });
    expect(body.subject).toContain('Career Roadmap');
    expect(body.to).toEqual([{ email: 'student@example.test' }]);
    expect(body.textContent).toContain(link);
    expect(body.htmlContent).toContain(`<p>${link}</p>`);
    expect(body.htmlContent).not.toContain('href=');
  },
);

test('handles incomplete configuration and reports provider errors without response data', async () => {
  expect(createAccountEmailSender({ ...config, apiKey: '' })).toBeUndefined();
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response('private details', { status: 401 })),
  );
  await expect(
    createAccountEmailSender(config)(
      'student@example.test',
      'a'.repeat(64),
      'reset',
    ),
  ).rejects.toThrow('The email provider rejected the request.');
});

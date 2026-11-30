const messages = {
  signup: {
    path: '/complete-signup',
    subject: 'Confirm your student signup',
    instruction: 'Follow this link to finish creating your student account.',
  },
  verify: {
    path: '/verify-email',
    subject: 'Confirm your account email address',
    instruction:
      'Follow this link and enter your current password to confirm your email.',
  },
  reset: {
    path: '/reset-password',
    subject: 'Reset your career recommendation account password',
    instruction: 'Follow this link to choose a new password.',
  },
};

export function createAccountEmailSender({ apiKey, from, clientUrl }) {
  if (!apiKey || !from) return undefined;

  return async (email, token, purpose) => {
    const { path, subject, instruction } = messages[purpose];
    const link = new URL(path, clientUrl);
    link.hash = new URLSearchParams({ token }).toString();
    const instructions = `${instruction} The link expires in 30 minutes. If the address is not clickable, copy it into your browser.`;
    const footer =
      'If you did not make this request, you can ignore this email.';
    // Supply the direct address as text so the email markup has no tracking link.
    const address = link.href
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;');

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sender: { email: from, name: 'Career Recommendation System' },
        to: [{ email }],
        subject,
        textContent: `${instructions}\n\n${link}\n\n${footer}`,
        htmlContent: `<p>${instructions}</p><p>${address}</p><p>${footer}</p>`,
      }),
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });

    await response.body?.cancel();
    if (!response.ok)
      throw new Error('The email provider rejected the request.');
  };
}

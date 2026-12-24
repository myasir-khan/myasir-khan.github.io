import { WEB3FORMS_ACCESS_KEY } from './config';

const ENDPOINT = 'https://api.web3forms.com/submit';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type FieldName = 'name' | 'email' | 'subject' | 'message';

function validate(form: HTMLFormElement): Partial<Record<FieldName, string>> {
  const v = (n: FieldName) => (form.elements.namedItem(n) as HTMLInputElement).value.trim();
  const errors: Partial<Record<FieldName, string>> = {};
  if (v('name').length < 2) errors.name = 'Please enter your name.';
  if (!EMAIL_RE.test(v('email'))) errors.email = 'Please enter a valid email address so I can reply.';
  if (v('subject').length < 3) errors.subject = 'Please add a short subject.';
  if (v('message').length < 10) errors.message = 'Please write at least a sentence (10 characters or more).';
  return errors;
}

export function initContact() {
  const form = document.getElementById('contactForm') as HTMLFormElement | null;
  if (!form) return;
  const status = document.getElementById('formStatus')!;
  const submit = document.getElementById('formSubmit') as HTMLButtonElement;
  const fields: FieldName[] = ['name', 'email', 'subject', 'message'];

  function showErrors(errors: Partial<Record<FieldName, string>>) {
    for (const f of fields) {
      const input = form!.elements.namedItem(f) as HTMLInputElement;
      const err = document.getElementById(`e-${f}`)!;
      err.textContent = errors[f] ?? '';
      input.setAttribute('aria-invalid', String(!!errors[f]));
    }
  }
  // Re-check a field as soon as the visitor fixes it.
  for (const f of fields) {
    (form.elements.namedItem(f) as HTMLElement).addEventListener('input', () => {
      if ((form.elements.namedItem(f) as HTMLInputElement).getAttribute('aria-invalid') !== 'true') return;
      const e = validate(form);
      document.getElementById(`e-${f}`)!.textContent = e[f] ?? '';
      (form.elements.namedItem(f) as HTMLInputElement).setAttribute('aria-invalid', String(!!e[f]));
    });
  }

  function setState(state: 'idle' | 'loading' | 'success' | 'error', msg = '') {
    form!.dataset.state = state;
    submit.disabled = state === 'loading';
    submit.setAttribute('aria-busy', String(state === 'loading'));
    (submit.querySelector('.btn__label') as HTMLElement).textContent = state === 'loading' ? 'Sending…' : 'Send message';
    status.textContent = msg;
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const errors = validate(form);
    showErrors(errors);
    const first = fields.find(f => errors[f]);
    if (first) { (form.elements.namedItem(first) as HTMLElement).focus(); setState('error', 'Please fix the highlighted fields.'); return; }

    const data = new FormData(form);
    // Honeypot: a real visitor never ticks the hidden box. Pretend success for bots.
    if (data.get('botcheck')) { form.reset(); setState('success', 'Thanks! Your message has been sent.'); return; }

    if (!WEB3FORMS_ACCESS_KEY || WEB3FORMS_ACCESS_KEY.startsWith('YOUR_')) {
      setState('error', 'The contact form is not connected yet. Please email myasirkhan575@gmail.com directly.');
      return;
    }

    const name = String(data.get('name')).trim();
    const email = String(data.get('email')).trim();
    const subject = String(data.get('subject')).trim();
    const payload = {
      access_key: WEB3FORMS_ACCESS_KEY,
      subject: `Portfolio: ${subject}`,
      from_name: `${name} via portfolio`,
      replyto: email,            // replying to the notification email goes to the visitor
      name, email,
      message: String(data.get('message')).trim(),
      botcheck: false,
    };

    setState('loading');
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.message || `HTTP ${res.status}`);
      form.reset();
      showErrors({});
      setState('success', `Thanks, ${name}! Your message has been sent. I'll reply to ${email}.`);
    } catch (err) {
      const aborted = (err as Error).name === 'AbortError';
      setState('error', aborted
        ? 'The request timed out. Please try again, or email myasirkhan575@gmail.com.'
        : 'Sorry, your message could not be sent. Please try again, or email myasirkhan575@gmail.com.');
    } finally {
      clearTimeout(timeout);
    }
  });
}

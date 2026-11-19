'use client';

import React, { useState } from 'react';
import { useMagnet } from '@/hooks/useMagnet';
import { profile } from '@/content/site';
import { useAlter } from '@/lib/alter';
import { alter as ego } from '@/content/alter';

const fieldClass =
  'mt-2 w-full border-b border-cream/30 bg-transparent py-3 text-lg text-cream placeholder:text-cream/30 focus:border-cream focus:shadow-[0_1px_0_0_var(--cream)] focus-visible:outline-none';

export default function ContactForm() {
  const alter = useAlter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectBrief, setProjectBrief] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const sendRef = useMagnet<HTMLButtonElement>();
  const contactEmail = profile.social.email;
  const links = [
    ['GitHub', profile.social.github],
    ['X', profile.social.twitter],
    ['LinkedIn', profile.social.linkedin],
    ['Résumé', profile.resumeUrl],
  ].filter((link): link is [string, string] => Boolean(link[1]));

  const handleCopyEmail = () => {
    // Clipboard can be missing or blocked; the address stays visible and linked either way.
    navigator.clipboard?.writeText(contactEmail).then(() => {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }, () => {});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !projectBrief.trim()) {
      setErrorMsg('Please fill in all three fields.');
      setStatus('error');
      return;
    }

    setStatus('submitting');
    setErrorMsg('');

    try {
      // Static hosting has no server, so Web3Forms emails the message to me.
      // The access key is public by design (it only allows sending to my inbox).
      const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
      if (!accessKey) {
        throw new Error('Messaging is temporarily unavailable. Please email me directly.');
      }

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `New portfolio inquiry from ${name}`,
          from_name: 'Portfolio contact form',
          name,
          email,
          message: projectBrief,
        }),
      }).catch(() => {
        throw new Error('Could not reach the server. Please try again or email me directly.');
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'The message did not go through. Please try again or email me directly.');
      }

      // Only clear on success, so a failed send never loses what was typed.
      setStatus('success');
      setName('');
      setEmail('');
      setProjectBrief('');
    } catch (err) {
      console.error('Contact submit error:', err);
      setErrorMsg(err instanceof Error ? err.message : 'The message did not go through. Please email me directly.');
      setStatus('error');
    }
  };

  return (
    <section id="contact" data-tone="navy" className="flex min-h-[100dvh] flex-col justify-between bg-navy pb-10 pt-40 text-cream">
      <div className="mx-auto grid w-full max-w-[1200px] gap-16 px-4 md:grid-cols-2 md:px-10">
        <div>
          <h2 data-intro="view" className="breathe-scale font-display uppercase text-[clamp(52px,7vw,100px)] leading-[1.02] tracking-[-0.02em]">
            Let’s build something.
          </h2>
          <p data-intro-follow className="mt-8 max-w-[40ch] text-lg text-cream/75">
            {alter ? ego.contactLine : 'A product, a role, or an idea you want to test. Tell me what you have in mind.'}
          </p>
          <div data-intro-follow className="mt-10 flex flex-wrap items-baseline gap-x-5 gap-y-2">
            <a href={`mailto:${contactEmail}`} className="link-underline text-lg">
              {contactEmail}
            </a>
            <button type="button" onClick={handleCopyEmail} className="press text-sm text-cream/60" aria-live="polite">
              {copiedEmail ? 'Copied' : 'Copy'}
            </button>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {links.map(([label, url]) => (
              <li key={label}>
                <a href={url} target="_blank" rel="noopener noreferrer" className="nav-link">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid gap-8 sm:grid-cols-2">
            <label className="block text-sm text-cream/70">
              Name
              <input type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} />
            </label>
            <label className="block text-sm text-cream/70">
              Email
              <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={fieldClass} />
            </label>
          </div>
          <label className="block text-sm text-cream/70">
            What are you building?
            <textarea rows={4} required value={projectBrief} onChange={(e) => setProjectBrief(e.target.value)} className={`${fieldClass} resize-y`} />
          </label>

          <div className="flex flex-wrap items-center gap-6">
            <span className="relative inline-block">
              <span aria-hidden className="breathe-pulse absolute -inset-1.5 rounded bg-cream/20 blur-md" />
              <button
                ref={sendRef}
                type="submit"
                disabled={status === 'submitting'}
                className="press relative rounded bg-cream px-7 py-3.5 text-sm font-semibold text-navy focus-visible:outline-cream disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === 'submitting' ? 'Sending…' : 'Send message'}
              </button>
            </span>
            <p role="status" className="text-sm">
              {status === 'success' && 'Thanks, your message is in my inbox. I’ll reply soon.'}
              {status === 'error' && errorMsg}
            </p>
          </div>
        </form>
      </div>

      <footer className="mx-auto mt-32 w-full max-w-[1200px] px-4 md:px-10">
        <p className="border-t border-cream/15 pt-8 text-sm text-cream/50">
          © 2026 {profile.name}
          {alter && <span className="mt-2 block">{ego.disclaimer}</span>}
        </p>
      </footer>
    </section>
  );
}

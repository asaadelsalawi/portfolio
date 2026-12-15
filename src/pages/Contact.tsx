import { useState } from 'react'
import PageMain from '../components/PageMain'
import PageHeading from '../components/PageHeading'
import TextSection from '../components/TextSection'
import Reveal from '../components/Reveal'
import Button from '../components/Button'
import { DISPLAY } from '../components/Text'

const FIELD =
  'w-full rounded-[var(--radius-l4)] border border-[var(--color-border-default)] px-5 py-4 text-base placeholder:text-[var(--color-text-tertiary)] outline-none focus:border-black transition-colors'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-base font-semibold text-black">{label}</span>
      {children}
    </label>
  )
}

export default function Contact() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(fd)),
      })
      setStatus(res.ok ? 'sent' : 'error')
    } catch {
      setStatus('error')
    }
  }

  return (
    <PageMain>
      <PageHeading
        title="Get in touch"
        subtitle="I'd love to connect and hear your thoughts."
      />

      {status === 'sent' ? (
        <Reveal className="w-full">
          <section className="w-full">
            <p className={`${DISPLAY} text-black`}>
              Thanks! Your message is on its way. I'll get back to you soon.
            </p>
          </section>
        </Reveal>
      ) : (
        <TextSection heading="Send me a message">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <Field label="Name">
              <input required name="name" maxLength={120} type="text" placeholder="e.g. Fatima Mohammed" className={FIELD} />
            </Field>
            <Field label="Email address">
              <input required name="email" maxLength={200} type="email" placeholder="e.g. fatima@mohammed.com" className={FIELD} />
            </Field>
            <Field label="Message">
              <textarea
                required
                name="message"
                maxLength={5000}
                rows={6}
                placeholder="Anything you can imagine"
                className={`${FIELD} h-[184px] resize-none`}
              />
            </Field>
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute left-[-9999px] h-0 w-0 opacity-0"
            />
            {status === 'error' && (
              <p role="alert" className="text-base text-[var(--color-coral-dark)]">
                That didn't work. Please try again or write me directly at{' '}
                <a className="underline" href="mailto:hello@elsalawi.de">hello@elsalawi.de</a>.
              </p>
            )}
            <Button type="submit" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send →'}
            </Button>
          </form>
        </TextSection>
      )}
    </PageMain>
  )
}

// PREVIEW ONLY — how one pre-sales activity could look inside NAYA's chat.
// Content: activity 3 of the pre-sales onboarding plan (2 July 2025).
// Nothing is saved or sent anywhere; it is not served in production.
import React, { useState } from 'react';
import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import NayaHeader from '../../components/NayaHeader';
import { isProductionEnv } from '../../lib/store';

export const getServerSideProps: GetServerSideProps = async () =>
  isProductionEnv() ? { notFound: true } : { props: {} };

type Step = 'start' | 'note' | 'done';

function Bot({ children }: { children: React.ReactNode }) {
  return <div className="pv-msg"><div className="pv-av" aria-hidden>N</div><div className="pv-bub">{children}</div></div>;
}
function You({ text }: { text: string }) {
  return <div className="pv-msg user"><div className="pv-bub">{text}</div></div>;
}

const ASK_BODY = 'Hi Parshi,\n\nI’m preparing for the RFI and EOI walkthrough. Quick question:\n\n\n\nThanks!';

export default function PresalesPreview() {
  const [step, setStep] = useState<Step>('start');
  const [understood, setUnderstood] = useState('');
  const [question, setQuestion] = useState('');
  const [copied, setCopied] = useState(false);

  const note = `What I understood: ${understood.trim() || '…'}\nOne question I have: ${question.trim() || '…'}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(note); setCopied(true); } catch { setCopied(false); }
  };

  return (
    <div className="naya-page">
      <Head><title>NAYA · Pre-sales preview</title></Head>
      <NayaHeader title="NAYA" subtitle="Pre-sales · Week 2" badge="Preview" />
      <div className="pv-wrap">
        <div className="pv-note">Preview of one pre-sales activity. Nothing here is saved.</div>

        <Bot>
          <p><b>Sample RFIs and EOIs</b><br />Two walkthrough sessions with Parshi this week. Afterwards you present your understanding at the next huddle.</p>
          <div className="pv-res">Sample RFIs and EOIs<span className="pv-pending">link to be added by pre-sales</span></div>
          <div className="pv-res">Recent RFIs in the bid tracker<span className="pv-pending">link to be added by pre-sales</span></div>
          <p style={{ marginTop: 10 }}><b>Before the huddle</b> (about 15 minutes, optional): open one sample RFI and jot down what’s being asked, what’s unclear, and which boilerplate you’d start from.</p>
        </Bot>

        {step === 'start' && (
          <div className="pv-opts">
            <button className="pv-opt primary" onClick={() => setStep('note')}>Prepare my huddle note</button>
            <a className="pv-opt" href={`mailto:?subject=${encodeURIComponent('Question about the RFI walkthrough')}&body=${encodeURIComponent(ASK_BODY)}`}>Ask Parshi a question</a>
          </div>
        )}

        {step !== 'start' && (<>
          <You text="Prepare my huddle note" />
          <Bot>
            <p>Here’s a note to bring. Two lines is plenty.</p>
            <label className="pv-field"><span>What I understood</span>
              <textarea rows={2} value={understood} onChange={e => setUnderstood(e.target.value)} /></label>
            <label className="pv-field"><span>One question I have</span>
              <textarea rows={2} value={question} onChange={e => setQuestion(e.target.value)} /></label>
            {copied && <p style={{ marginTop: 10, color: '#047857' }}>Copied. Paste it wherever you keep huddle notes.</p>}
          </Bot>
        </>)}

        {step === 'note' && (
          <div className="pv-opts">
            <button className="pv-opt primary" onClick={copy}>Copy note</button>
            <button className="pv-opt" onClick={() => setStep('done')}>Mark session done</button>
          </div>
        )}

        {step === 'done' && (<>
          <You text="Mark session done" />
          <Bot><p>Nice work. Next in your plan: <b>boilerplate search exercises</b> with Aayushi.</p></Bot>
        </>)}
      </div>
    </div>
  );
}

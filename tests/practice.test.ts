import { describe, it, expect, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import { PRACTICES, readinessSummary, DEMO_ATTEMPTS } from '../lib/practice';
import { getServerSideProps } from '../pages/lab';

const saved = { ...process.env };
afterEach(() => { process.env = { ...saved }; });

describe('connected practice prototype', () => {
  it('is not served in production', async () => {
    process.env.VERCEL_ENV = 'production';
    expect(await getServerSideProps({} as any)).toEqual({ notFound: true });
    process.env.VERCEL_ENV = 'preview';
    expect(await getServerSideProps({} as any)).toEqual({ props: {} });
  });

  it('links only to resources that already exist in the analyst journey', () => {
    const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
    for (const p of PRACTICES) for (const r of p.learn) {
      if (r.url) expect(html).toContain(r.url);
      else if (!r.pending) expect(r.label).toMatch(/session/i); // a session, not a document
    }
  });

  it('keeps learning progress and reviewer feedback separate', () => {
    const r = readinessSummary(100, DEMO_ATTEMPTS[0]);
    expect(r.learning).toBe('Learning activities complete');
    expect(r.feedback).toBe('Needs support');
    expect(readinessSummary(100).feedback).toBe('—'); // complete activities never imply readiness
  });
});

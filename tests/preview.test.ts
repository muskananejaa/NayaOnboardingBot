import { describe, it, expect, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import { getServerSideProps } from '../pages/preview/presales';

const saved = { ...process.env };
afterEach(() => { process.env = { ...saved }; });

describe('pre-sales preview', () => {
  it('is not served in production', async () => {
    process.env.VERCEL_ENV = 'production';
    expect(await getServerSideProps({} as any)).toEqual({ notFound: true });
    process.env.VERCEL_ENV = 'preview';
    expect(await getServerSideProps({} as any)).toEqual({ props: {} });
  });
});

describe('Practice Room try-it lines', () => {
  it('are optional text on existing recordings only', () => {
    const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
    expect(html.match(/tryIt:/g)).toHaveLength(4);
    const m9 = html.slice(html.indexOf("{ id:'M9'"), html.indexOf("// Month 2"));
    expect(m9).toContain("kind:'selfpaced'");
    expect(m9.match(/tryIt:/g)).toHaveLength(4);
  });
});

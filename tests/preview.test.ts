import { describe, it, expect, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import { getServerSideProps } from '../pages/index';

const saved = { ...process.env };
afterEach(() => { process.env = { ...saved }; });

async function servedHtml() {
  let body = '';
  const res: any = { setHeader() {}, write(s: string) { body += s; }, end() {} };
  await getServerSideProps({ res } as any);
  return body;
}

describe('pre-sales preview journey', () => {
  it('is never served in production; the analyst page is served unchanged', async () => {
    process.env.VERCEL_ENV = 'production';
    const html = await servedHtml();
    expect(html).toBe(fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8'));
    expect(html).not.toContain('Which team are you joining?');
  });

  it('is added after the analyst script on preview builds', async () => {
    process.env.VERCEL_ENV = 'preview';
    const html = await servedHtml();
    expect(html).toContain('Which team are you joining?');
    expect(html.indexOf('Which team are you joining?')).toBeGreaterThan(html.indexOf('function openTask('));
  });

  it('covers all eight activities of the pre-sales plan, and links nothing invented', () => {
    const src = fs.readFileSync(path.join(__dirname, '..', 'lib', 'journeys', 'presales.js'), 'utf8');
    const refs = Array.from(src.matchAll(/ref: 'Plan activity (\d)'/g)).map(m => m[1]).sort();
    expect(refs).toEqual(['1', '2', '3', '4', '5', '6', '7', '8']);
    const urls = Array.from(src.matchAll(/url: '([^']+)'/g)).map(m => m[1]);
    expect(urls).toEqual(['https://www.niit.com/en/learning-outsourcing/']); // the only link in the plan; others reuse LINKS.*
  });
});

describe('Practice Room try-it lines', () => {
  it('are optional text on existing recordings only', () => {
    const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
    const m9 = html.slice(html.indexOf("{ id:'M9'"), html.indexOf('// Month 2'));
    expect(m9).toContain("kind:'selfpaced'");
    expect(html.match(/tryIt:/g)).toHaveLength(4);
    expect(m9.match(/tryIt:/g)).toHaveLength(4);
  });
});

import type { GetServerSideProps } from 'next';
import fs from 'fs';
import path from 'path';
import { isProductionEnv } from '../lib/store';

// The analyst conversational joiner is a single self-contained
// static file (public/index.html) rather than a React page — serving it at
// `/` (not `/index.html`) means streaming its raw bytes directly from here.
//
// Outside production only, the pre-sales preview journey is appended after
// the page's own script (lib/journeys/presales.js). Production is unchanged.
export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  let html = fs.readFileSync(path.join(process.cwd(), 'public', 'index.html'), 'utf8');
  if (!isProductionEnv()) {
    const preview = fs.readFileSync(path.join(process.cwd(), 'lib', 'journeys', 'presales.js'), 'utf8');
    html = html.replace(/<\/body>\s*<\/html>\s*$/, `<script>\n${preview}\n</script>\n</body>\n</html>\n`);
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.write(html);
  res.end();
  return { props: {} };
};

export default function Index() {
  return null;
}

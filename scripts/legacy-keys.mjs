// Finds (and, only with --delete, removes) records left by the retired
// contractor/invitation feature. Nothing in the current app reads these keys.
//   KV_REST_API_URL=... KV_REST_API_TOKEN=... node scripts/legacy-keys.mjs           # dry run: list only
//   KV_REST_API_URL=... KV_REST_API_TOKEN=... node scripts/legacy-keys.mjs --delete  # delete exactly what was listed
// Never flushes the database and never touches user:*, naya:users or audit:*.
const url = process.env.KV_REST_API_URL, token = process.env.KV_REST_API_TOKEN;
if (!url || !token) { console.error('Set KV_REST_API_URL and KV_REST_API_TOKEN for the database to inspect.'); process.exit(1); }
const kv = async (...cmd) => {
  const r = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(cmd) });
  if (!r.ok) throw new Error(`Database request failed (${r.status})`);
  return (await r.json()).result;
};
const scan = async pattern => {
  const keys = []; let cursor = '0';
  do { const [next, batch] = await kv('SCAN', cursor, 'MATCH', pattern, 'COUNT', 500); cursor = next; keys.push(...batch); } while (cursor !== '0');
  return keys;
};

const keys = [...await scan('contractor:*'), ...await scan('invite:*')];
if (await kv('EXISTS', 'naya:contractors')) keys.push('naya:contractors');
const safe = keys.filter(k => /^(contractor:|invite:|naya:contractors$)/.test(k));
console.log(`${safe.length} legacy key(s):`);
safe.forEach(k => console.log('  ' + k));

if (process.argv.includes('--delete') && safe.length) {
  for (let i = 0; i < safe.length; i += 100) await kv('DEL', ...safe.slice(i, i + 100));
  console.log(`Deleted ${safe.length} key(s).`);
} else if (safe.length) {
  console.log('Dry run — nothing deleted. Re-run with --delete after approval.');
}

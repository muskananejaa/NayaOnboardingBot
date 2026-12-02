// Prints a bcrypt hash for ADMIN_PASSWORD_HASH. The password is typed at a
// hidden prompt and never echoed, logged or written to disk.
//   node scripts/hash-password.mjs
import bcrypt from 'bcryptjs';

process.stderr.write('New admin password: ');
process.stdin.setRawMode?.(true);
let pw = '';
process.stdin.on('data', buf => {
  for (const ch of buf.toString('utf8')) {
    if (ch === '\r' || ch === '\n') {
      process.stdin.setRawMode?.(false);
      process.stderr.write('\n');
      if (pw.length < 12) { console.error('Use at least 12 characters.'); process.exit(1); }
      process.stdout.write(bcrypt.hashSync(pw, 12) + '\n');
      process.exit(0);
    } else if (ch === '\u0003') process.exit(130);
    else if (ch === '\u007f') pw = pw.slice(0, -1);
    else pw += ch;
  }
});

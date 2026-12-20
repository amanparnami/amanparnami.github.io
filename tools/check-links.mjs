// Builds the site twice, at "/" and under a throwaway sub-path, and checks
// that every internal link and asset in the output points at a real file.
// The second build proves links respect Astro's base path, so the site would
// survive a move to a GitHub project repo. Plain Node, no dependencies.
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, posix } from 'node:path';

// Absolute links to the site itself (the RSS feed uses these) are checked too.
const siteUrl = (process.env.SITE_URL ?? 'https://amanparnami.github.io').replace(/\/$/, '');

const builds = [
  { base: '/', outDir: 'dist' },
  { base: '/base-test/', outDir: 'dist-base-test' },
];

const attrPattern = /\s(?:href|src|srcset|content)="([^"]*)"/g;
const cssUrlPattern = /url\(\s*['"]?([^'")]+)['"]?\s*\)/g;
const xmlLinkPattern = /<(?:link|guid[^>]*)>([^<]+)<\//g;

function filesIn(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesIn(path) : [path];
  });
}

// Maps a URL path on the site to the file that would serve it.
function resolves(outDir, path) {
  const clean = decodeURIComponent(path.split(/[?#]/)[0]);
  const candidates = clean.endsWith('/')
    ? [join(outDir, clean, 'index.html')]
    : [join(outDir, clean), join(outDir, clean, 'index.html'), join(outDir, `${clean}.html`)];
  return candidates.some((file) => existsSync(file) && statSync(file).isFile());
}

function check({ base, outDir }) {
  execSync('npx astro build', {
    stdio: 'inherit',
    env: { ...process.env, SITE_URL: siteUrl, SITE_BASE: base, SITE_OUT_DIR: `./${outDir}` },
  });
  const broken = [];
  let checked = 0;
  for (const file of filesIn(outDir).filter((f) => /\.(html|css|xml)$/.test(f))) {
    const pagePath = '/' + posix.relative(outDir, file.split('\\').join('/'));
    const text = readFileSync(file, 'utf8');
    const refs = [...text.matchAll(attrPattern), ...text.matchAll(cssUrlPattern), ...text.matchAll(xmlLinkPattern)]
      .flatMap((m) => m[1].split(',').map((part) => part.trim().split(/\s+/)[0]))
      .map((ref) => (ref.startsWith(siteUrl) ? ref.slice(siteUrl.length) || '/' : ref))
      .filter((ref) => ref && !/^(?:[a-z]+:|\/\/|#|data:)/i.test(ref) && /^[./]/.test(ref));
    for (const ref of refs) {
      checked++;
      const absolute = ref.startsWith('/') ? ref : posix.join(posix.dirname(pagePath), ref);
      const inBase = absolute.startsWith(base);
      const sitePath = inBase ? '/' + absolute.slice(base.length) : absolute;
      if (!inBase || !resolves(outDir, sitePath)) broken.push(`${pagePath} → ${ref}${inBase ? '' : ' (outside base path)'}`);
    }
  }
  return { checked, broken };
}

let failed = false;
for (const build of builds) {
  const { checked, broken } = check(build);
  console.log(`\nBase "${build.base}": ${checked} internal links checked, ${broken.length} broken.`);
  broken.forEach((line) => console.log(`  ✗ ${line}`));
  failed ||= broken.length > 0;
}
process.exit(failed ? 1 : 0);

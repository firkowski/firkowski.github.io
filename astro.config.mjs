import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';

const domain = readFileSync(new URL('./CNAME', import.meta.url), 'utf8').trim();

export default defineConfig({
  site: 'https://' + domain,
  output: 'static',
  devToolbar: { enabled: false },
});

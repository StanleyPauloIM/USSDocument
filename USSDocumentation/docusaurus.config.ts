import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'USSDocumentation',
tagline: 'Stunning docs for the Ola USSD Client',
  favicon: 'img/favicon.ico',
  future: { v4: true },
  url: 'https://example.com',
  baseUrl: '/',
  organizationName: 'pavulla-tech',
  projectName: 'USSDocument',
  onBrokenLinks: 'throw',
  i18n: { defaultLocale: 'en', locales: ['en'] },
  presets: [
    [
      'classic',
      {
        docs: { sidebarPath: './sidebars.ts' },
        blog: false,
        theme: { customCss: './src/css/custom.css' },
      } satisfies Preset.Options,
    ],
  ],
  markdown: { mermaid: true },
  themes: ['@docusaurus/theme-mermaid'],
  themeConfig: {
    image: 'img/docusaurus-social-card.jpg',
    colorMode: { respectPrefersColorScheme: true },
    navbar: {
      title: 'USSDocumentation',
      logo: { alt: 'Docusaurus Dinosaur', src: 'img/docusaurus.svg' },
      items: [
        { to: '/docs/overview/overview', label: 'Overview', position: 'left' },
        { to: '/docs/guides/integration-guide', label: 'Guides', position: 'left' },
        { to: '/docs/reference/api-reference', label: 'Reference', position: 'left' },
        { to: '/docs/examples/integration-examples', label: 'Examples', position: 'left' },
        { href: 'https://github.com/pavulla-tech/hula-ussd-client', label: 'GitHub', position: 'right' },
      ],
    },
    footer: {
      style: 'dark',
logo: { alt: 'Docusaurus Dinosaur', src: 'img/docusaurus.svg', href: 'https://pavulla.com' },
      links: [
        {
          title: 'Product',
          items: [
            { label: 'Overview', to: '/docs/overview/overview' },
            { label: 'Guides', to: '/docs/guides/integration-guide' },
            { label: 'API Reference', to: '/docs/reference/api-reference' },
            { label: 'Examples', to: '/docs/examples/integration-examples' },
          ],
        },
        {
          title: 'Resources',
          items: [
            { label: 'Repository', href: 'https://github.com/pavulla-tech/hula-ussd-client' },
            { label: 'Issues', href: 'https://github.com/pavulla-tech/hula-ussd-client/issues' },
            { label: 'Releases', href: 'https://github.com/pavulla-tech/hula-ussd-client/releases' },
          ],
        },
{
          title: 'Company',
          items: [
            { html: '<div class="footer-icons"><a href="https://pavulla.com" target="_blank" rel="noopener" aria-label="Pavulla website"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 100 20 10 10 0 000-20Zm6.93 6h-3.11a15.7 15.7 0 00-1.2-3.28A8.03 8.03 0 0118.93 8ZM12 4c.83 0 2.24 1.9 2.9 4H9.1C9.76 5.9 11.17 4 12 4ZM8.38 4.72A15.7 15.7 0 007.18 8H4.07a8.03 8.03 0 014.31-3.28ZM4.07 10h3a17.7 17.7 0 000 4h-3a8.05 8.05 0 010-4Zm.62 6h3.11c.3 1.13.71 2.27 1.2 3.28A8.03 8.03 0 014.69 16ZM12 20c-.83 0-2.24-1.9-2.9-4h5.8c-.66 2.1-2.07 4-2.9 4Zm3.62-.72c.49-1.01.9-2.15 1.2-3.28h3.11A8.03 8.03 0 0115.62 19.28ZM19.93 14h-3a17.7 17.7 0 000-4h3a8.05 8.05 0 010 4Z"/></svg><span>pavulla.com</span></a><a href="mailto:info@pavulla.com" aria-label="Email Pavulla"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6a2 2 0 012-2h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6Zm2 0l8 5 8-5H4Zm16 2.236l-8 5-8-5V18h16V8.236Z"/></svg><span>info@pavulla.com</span></a><a href="https://github.com/pavulla-tech" target="_blank" rel="noopener" aria-label="Pavulla on GitHub"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .5a12 12 0 00-3.79 23.4c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.75.08-.73.08-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.34-5.47-5.95 0-1.31.47-2.38 1.24-3.22-.12-.31-.54-1.56.12-3.26 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 016 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.7.24 2.95.12 3.26.77.84 1.24 1.9 1.24 3.22 0 4.62-2.8 5.65-5.48 5.95.43.37.82 1.1.82 2.23v3.3c0 .32.22.69.82.58A12 12 0 0012 .5z"/></svg><span>GitHub</span></a></div>' },
            { html: '<span style="opacity:.85">Need USSD integration help?</span>' },
            { html: '<a class="button button--secondary button--sm" href="https://github.com/pavulla-tech/hula-ussd-client/issues/new/choose" target="_blank" rel="noopener">Talk to Pavulla</a>' },
          ],
        },
        {
          title: 'Stay in the loop',
          items: [
            { html: '<div class="footer-cta"><div>Get updates and tips about USSD integration.</div><div style="margin-top:.5rem"><a class="button button--secondary button--sm" href="https://github.com/pavulla-tech/hula-ussd-client#readme" target="_blank" rel="noopener">Read the README</a></div></div>' },
          ],
        },
      ],
      copyright: `© ${new Date().getFullYear()} Pavulla. All rights reserved.`,
    },
    prism: { theme: prismThemes.github, darkTheme: prismThemes.dracula },
  } satisfies Preset.ThemeConfig,
};

export default config;

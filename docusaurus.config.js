import {github as lightCodeTheme} from 'prism-react-renderer';
import {dracula as darkCodeTheme}  from 'prism-react-renderer';

/** @type {import('@docusaurus/types').DocusaurusConfig} */
(module.exports = {
  title: 'Firefox Ecosystem Platform',
  tagline: 'Documentation for Mozilla accounts, Sync and more',
  url: 'https://mozilla.github.io',
  baseUrl: '/ecosystem-platform/',
  onBrokenLinks: 'warn',
  favicon: 'img/firefox-logo.png',
  organizationName: 'mozilla',
  projectName: 'ecosystem-platform',
  trailingSlash: false,
  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },
  themes:['@docusaurus/theme-mermaid'],
  clientModules: [require.resolve('./src/js/fxa-sitemap-live.js')],
  plugins: [
    require.resolve('./src/plugins/fxa-sitemap-screens.js'),
    // @redocly/openapi-core maps https-proxy-agent to false for browsers, but
    // the server (SSG) bundle ignores the browser field and pulls it in, along
    // with `debug`. docusaurus-theme-redoc defines process.env.DEBUG as
    // undefined, so newer webpack emits `(void 0) = namespaces`, a SyntaxError.
    () => ({
      name: 'stub-https-proxy-agent',
      configureWebpack: () => ({
        resolve: { alias: { 'https-proxy-agent': false } },
      }),
    }),
  ],

  presets: [
    [
      '@docusaurus/preset-classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          routeBasePath: "/",
          sidebarPath: require.resolve('./sidebars.js'),
          editUrl: 'https://github.com/mozilla/ecosystem-platform/edit/master/',
        },
        blog: false,
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      }),
    ],
    [
      'redocusaurus',
      ({
        specs: [
          {
            // Comes from https://api.accounts.firefox.com/swagger.json .  We're not using the URL here due to CORS errors, we pull updates in via a github action
            spec: 'api-swagger.json',
            route: '/api',
          },
          {
            // Comes from https://api.payments.firefox.com/swagger.json .  We're not using the URL here due to CORS errors, we pull updates in via a github action
            spec: 'api-payments.json',
            route: '/payments-api',
          },
        ],
        option: {
          sortTagsAlphabetically: true,
        }
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      colorMode: {
        defaultMode: "light",
        respectPrefersColorScheme: true,
      },
      docs: {
        sidebar: {
          hideable: true,
        },
      },
      navbar: {
        title: 'Firefox Ecosystem Platform',
        logo: {
          alt: 'Ecosystem Platform Logo',
          src: 'img/firefox-logo.png',
        },
        items: [
          {
            href: "https://github.com/mozilla/ecosystem-platform",
            label: "GitHub",
            position: "right",
          },
        ],
      },
      footer: {
        style: 'light',
        links: [],
        copyright: `Copyright © ${new Date().getFullYear()} Mozilla Corporation.`,
      },
      prism: {
        theme: lightCodeTheme,
        darkTheme: darkCodeTheme,
      },
      algolia: {
        appId: 'RFM5H13DFK',
        apiKey: '8751d831ab7e8c4439d8eff5b100490c',
        indexName: 'firefox-ecosystem-framework',
      },
    }),
});

---
title: Serve Production Build of Settings Locally
---

Occasionally you might need to serve the production build of Settings locally to test or verify something.  If you already have the stack up and running, do the following to serve the production bundle instead of proxying to the Webpack devserver.

1. Build the dev bundle of Settings with `PUBLIC_URL=/settings/dev nx build-react-dev fxa-settings` from the project root directory.  The content server serves Settings from `packages/fxa-settings/build/<STATIC_SETTINGS_DIRECTORY>`, so it needs no copy step.
1. Set `PROXY_SETTINGS=false` and `STATIC_SETTINGS_DIRECTORY='dev'` for shell/env vars.
1. Restart the content server with `pm2 restart content --update-env`.


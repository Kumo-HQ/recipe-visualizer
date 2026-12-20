// @ts-check
import { defineWixConfig } from '@wix/cli/config';
import customExtensions from '@wix/custom-extensions/flow';

const appId = 'ba590019-0449-483e-8e12-b37c6fba2225';
// The public app ID lets Wix bundle the editor SDK without local credentials.
process.env.WIX_CLIENT_ID ??= appId;

export default defineWixConfig({
  flows: [
    customExtensions({
      appId,
      projectId: 'recipe-visualizer',
    }),
  ],
});

const autoprefixer = require('autoprefixer');
const postcssPresetEnv = require('postcss-preset-env');
const atImport = require('postcss-import');

const plugins = [
  atImport,
  autoprefixer,
  postcssPresetEnv({
    stage: 1,
    preserve: true,
    features: {
      'custom-properties': true,
    },
  }),
];

const isDev = process.env.APP_ENV === 'development';

if (!isDev) {
  const cssnano = require('cssnano');

  [].push.apply(plugins, [
    // cssnano 10 runs its default preset when no preset is given.
    cssnano(),
  ]);
}

module.exports = { plugins };

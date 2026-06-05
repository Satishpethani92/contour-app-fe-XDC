'use strict';

const fs = require('fs');
const path = require('path');
const paths = require('./paths');
const chalk = require('react-dev-utils/chalk');
const resolve = require('resolve');

/**
 * Get additional module paths based on the baseUrl of a compilerOptions object.
 *
 * @param {Object} options
 */
function getAdditionalModulePaths(options = {}) {
  const baseUrl = options.baseUrl;

  if (!baseUrl) {
    return '';
  }

  const baseUrlResolved = path.resolve(paths.appPath, baseUrl);

  // We don't need to do anything if `baseUrl` is set to `node_modules`. This is
  // the default behavior.
  if (path.relative(paths.appNodeModules, baseUrlResolved) === '') {
    return null;
  }

  // Allow the user set the `baseUrl` to `appSrc`.
  if (path.relative(paths.appSrc, baseUrlResolved) === '') {
    return [paths.appSrc];
  }

  // If the path is equal to the root directory we ignore it here.
  // We don't want to allow importing from the root directly as source files are
  // not transpiled outside of `src`. We do allow importing them with the
  // absolute path (e.g. `src/Components/Button.js`) but we set that up with
  // an alias.
  if (path.relative(paths.appPath, baseUrlResolved) === '') {
    return null;
  }

  // Otherwise, throw an error.
  throw new Error(
    chalk.red.bold(
      "Your project's `baseUrl` can only be set to `src` or `node_modules`." +
        ' Create React App does not support other values at this time.'
    )
  );
}

/**
 * Get webpack aliases based on the baseUrl of a compilerOptions object.
 *
 * @param {*} options
 */
function getWebpackAliases(options = {}) {
  const baseUrl = options.baseUrl;

  if (!baseUrl) {
    return {};
  }

  const baseUrlResolved = path.resolve(paths.appPath, baseUrl);

  if (path.relative(paths.appPath, baseUrlResolved) === '') {
    return {
      // TODO: remove all except "src"
      src: paths.appSrc,
      Assets: path.resolve(paths.appSrc, 'assets'),
      Voltron: path.resolve(paths.appSrc, 'app'),
      Services: path.resolve(paths.appSrc, 'app/services'),
      Components: path.resolve(paths.appSrc, 'app/components'),
      Containers: path.resolve(paths.appSrc, 'app/containers'),
      Pipes: path.resolve(paths.appSrc, 'app/pipes'),
      Convert: path.resolve(paths.appSrc, 'app/convert'),
      Layouts: path.resolve(paths.appSrc, 'app/layouts'),
      Wrappers: path.resolve(paths.appSrc, 'app/wrappers'),
      Tools: path.resolve(paths.appSrc, 'app/tools'),
      Enum: path.resolve(paths.appSrc, 'app/enum'),
      Decorators: path.resolve(paths.appSrc, 'app/decorators')
    };
  }
}

/**
 * Get jest aliases based on the baseUrl of a compilerOptions object.
 *
 * @param {*} options
 */
function getJestAliases(options = {}) {
  const baseUrl = options.baseUrl;

  if (!baseUrl) {
    return {};
  }

  const baseUrlResolved = path.resolve(paths.appPath, baseUrl);

  if (path.relative(paths.appPath, baseUrlResolved) === '') {
    // TODO: remove all except "src"
    return {
      '^src/(.*)$': '<rootDir>/src/$1',
      '^Voltron(.*)$': '<rootDir>/src/app/$1',
      '^Assets(.*)$': '<rootDir>/src/assets/$1',
      '^Pipes(.*)$': '<rootDir>/src/app/pipes/$1',
      '^Services(.*)$': '<rootDir>/src/app/services/$1',
      '^Components(.*)$': '<rootDir>/src/app/components/$1',
      '^Containers(.*)$': '<rootDir>/src/app/containers/$1',
      '^Convert(.*)$': '<rootDir>/src/app/convert/$1',
      '^Layouts(.*)$': '<rootDir>/src/app/layouts/$1',
      '^Wrappers(.*)$': '<rootDir>/src/app/wrappers/$1',
      '^Tools(.*)$': '<rootDir>/src/app/tools/$1',
      '^Enum(.*)$': '<rootDir>/src/app/enum/$1'
    };
  }
}

function getModules() {
  const ts = require(resolve.sync('typescript', {
    basedir: paths.appNodeModules
  }));
  let config = ts.readConfigFile(paths.appTsConfig, ts.sys.readFile).config;

  config = config || {};
  const options = config.compilerOptions || {};

  const additionalModulePaths = getAdditionalModulePaths(options);

  return {
    additionalModulePaths: additionalModulePaths,
    webpackAliases: getWebpackAliases(options),
    jestAliases: getJestAliases(options)
  };
}

module.exports = getModules();

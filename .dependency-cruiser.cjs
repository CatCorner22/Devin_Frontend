/** Boundary rules. `core` is pure: no React, no browser code, and it never imports from an app. */
module.exports = {
  forbidden: [
    { name: 'core-stays-pure', severity: 'error', comment: 'packages/core must not import React or anything from apps/ or plugin/.', from: { path: '^packages/core' }, to: { path: '(^apps/|^plugin/|node_modules/react|node_modules/react-dom|node_modules/@fontsource)' } },
    { name: 'kit-stands-alone', severity: 'error', comment: 'packages/kit imports nothing but zod, so that it can be lifted out whole.', from: { path: '^packages/kit/src' }, to: { pathNot: '(^packages/kit/src|node_modules/zod)' } },
    { name: 'fitter-measures-only', severity: 'error', comment: 'The Fitter\'s measuring code imports the kit and its browser tools only; it never imports the Studio or the core, so a fault in either cannot change how a page is measured. The command in plugin/scripts is outside this rule: it takes the tokens, the validation and the list of unset craft rules from the core, so a fault there can change the grade.', from: { path: '^plugin/src' }, to: { pathNot: '(^plugin/src|^packages/kit/src|node_modules/(playwright|axe-core)|^(node:)?(fs|module|path|url)$)' } },
    { name: 'no-circular', severity: 'error', from: {}, to: { circular: true } },
    { name: 'no-orphans-in-core', severity: 'warn', from: { orphan: true, path: '^packages/core/src' }, to: {} },
  ],
  options: { doNotFollow: { path: 'node_modules' }, tsPreCompilationDeps: true, tsConfig: { fileName: 'tsconfig.base.json' }, exclude: { path: '(^|/)(dist|phase0)/' } },
};

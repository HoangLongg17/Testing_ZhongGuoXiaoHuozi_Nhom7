const ts = require('typescript');

module.exports = {
  process(sourceText, sourcePath) {
    const result = ts.transpileModule(sourceText, {
      fileName: sourcePath,
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
        sourceMap: true,
        inlineSources: true,
      },
      reportDiagnostics: true,
    });

    const errors = (result.diagnostics || []).filter(
      diagnostic => diagnostic.category === ts.DiagnosticCategory.Error,
    );
    if (errors.length) {
      throw new Error(errors.map(diagnostic => ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ')).join(' | '));
    }

    return { code: result.outputText, map: JSON.parse(result.sourceMapText) };
  },
};

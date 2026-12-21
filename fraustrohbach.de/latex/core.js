var Module = typeof BusytexPipeline != 'undefined' ? BusytexPipeline : {};
(() => {
  // Exinia core package: files are created synchronously from self.__EXCORE,
  // which the worker downloads (with progress) before the engine starts.
  function runWithFS(Module) {
    const P = self.__EXPKG, buf = self.__EXCORE;
    for (const d of P.dirs) { const i = d.lastIndexOf('/'); Module['FS_createPath'](d.slice(0, i) || '/', d.slice(i + 1), true, true); }
    for (const [f, s, e] of P.files) { const i = f.lastIndexOf('/'); Module['FS_createDataFile'](f.slice(0, i) || '/', f.slice(i + 1), buf.subarray(s, e), true, true, true); }
  }
  if (Module['calledRun']) runWithFS(Module);
  else { if (!Module['preRun']) Module['preRun'] = []; Module['preRun'].push(runWithFS); }
})();

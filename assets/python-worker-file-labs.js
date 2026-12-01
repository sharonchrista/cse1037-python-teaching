let pyodide = null;
let loading = null;
function send(kind, text) { self.postMessage({ kind, text: String(text) }); }
async function prepare() {
  if (pyodide) return pyodide;
  if (!loading) loading = (async () => {
    let lastError = null;
    for (const url of [
      "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js",
      "https://unpkg.com/pyodide@0.27.7/pyodide.js"
    ]) {
      try { importScripts(url); if (typeof loadPyodide === "function") break; }
      catch (e) { lastError = e; }
    }
    if (typeof loadPyodide !== "function") {
      throw Error("Python runtime download failed. Check your internet connection or CDN access. " + String(lastError || ""));
    }
    return await loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/" });
  })();
  try { pyodide = await loading; }
  catch (e) { loading = null; throw e; }
  return pyodide;
}
self.onmessage = async (e) => {
  try {
    send("status", "Downloading/loading Python runtime…");
    const py = await prepare();
    py.setStdout({ batched: s => send("output", s + "\n") });
    py.setStderr({ batched: s => send("output", s + "\n") });
    send("status", "Running Python…");
    await py.runPythonAsync(String(e.data?.code ?? ""));
    send("done", "Completed");
  } catch (error) {
    send("error", String(error && error.stack ? error.stack : error));
  }
};
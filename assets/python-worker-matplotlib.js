let pyodide=null, loading=null;
function send(kind,text){self.postMessage({kind,text:String(text)});}
async function prepare(){
 if(pyodide)return pyodide;
 if(!loading)loading=(async()=>{importScripts("https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js");return await loadPyodide({indexURL:"https://cdn.jsdelivr.net/pyodide/v0.27.7/full/"});})();
 try{pyodide=await loading;}catch(e){loading=null;throw e;}
 return pyodide;
}
self.onmessage=async e=>{
 try{
  send("status","Loading Python…");
  const py=await prepare(),code=String(e.data?.code??"");
  send("status","Loading NumPy and Matplotlib…");
  await py.loadPackage(["numpy","matplotlib"]);
  py.setStdout({batched:s=>send("output",s+"\n")});
  py.setStderr({batched:s=>send("output",s+"\n")});
  await py.runPythonAsync("import matplotlib\nmatplotlib.use('AGG')\nimport matplotlib.pyplot as plt");
  send("status","Executing code…");
  await py.runPythonAsync(code);
  let result=await py.runPythonAsync(
    "import io,base64\n" +
    "_png_result = None\n" +
    "if plt.get_fignums():\n" +
    "    _buf = io.BytesIO()\n" +
    "    plt.gcf().savefig(_buf, format='png', dpi=100, bbox_inches='tight')\n" +
    "    _png_result = base64.b64encode(_buf.getvalue()).decode('ascii')\n" +
    "_png_result"
  );
  if(result)send("image",result);
  send("done","Completed");
 }catch(err){send("error",String(err?.stack||err));}
};
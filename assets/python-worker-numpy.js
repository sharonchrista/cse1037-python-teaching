let pyodide=null,loading=null;
function send(kind,text){self.postMessage({kind,text:String(text)})}
async function setup(){
 if(pyodide)return pyodide;
 if(!loading)loading=(async()=>{
  try{importScripts("https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js")}
  catch(e){throw Error("Python runtime download failed. Check internet/CDN access: "+e)}
  return await loadPyodide({indexURL:"https://cdn.jsdelivr.net/pyodide/v0.27.7/full/"});
 })();
 try{pyodide=await loading}catch(e){loading=null;throw e}
 return pyodide;
}
self.onmessage=async e=>{
 try{
  send("status","Loading Python runtime…");
  const py=await setup();
  const code=String(e.data?.code??"");
  send("status","Loading NumPy and required packages…");
  await py.loadPackagesFromImports(code);
  py.setStdout({batched:s=>send("output",s+"\n")});
  py.setStderr({batched:s=>send("output",s+"\n")});
  send("status","Running Python…");
  await py.runPythonAsync(code);
  send("done","Completed");
 }catch(err){send("error",String(err?.stack||err))}
};
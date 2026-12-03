import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('../dist',import.meta.url));
const port=Number(process.env.PORT||4180);
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};
if(!existsSync(resolve(root,'index.html'))){console.error('Missing dist/index.html. Restore the ZIP contents or run npm run build.');process.exit(1);}
const server=createServer((req,res)=>{
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
  let pathname;
  try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}
  catch{res.writeHead(400).end();return;}
  if(pathname.includes('\\')||pathname.includes('\0')){res.writeHead(400).end();return;}
  const candidate=resolve(root,'.'+pathname);
  if(candidate!==root&&!candidate.startsWith(root+sep)){res.writeHead(403).end();return;}
  let file=candidate,status=200;
  if(existsSync(file)&&statSync(file).isDirectory())file=resolve(file,'index.html');
  if(!existsSync(file)&&!extname(candidate)&&existsSync(candidate+'.html'))file=candidate+'.html';
  if(!existsSync(file)||!statSync(file).isFile()){status=404;file=resolve(root,'404.html');}
  res.writeHead(status,{'Content-Type':types[extname(file)]||'application/octet-stream','Content-Length':statSync(file).size,'X-Content-Type-Options':'nosniff'});
  if(req.method==='HEAD'){res.end();return;}
  createReadStream(file).on('error',()=>res.destroy()).pipe(res);
});
server.listen(port,'127.0.0.1',()=>console.log('VELORA is running at http://127.0.0.1:'+port));
server.on('error',error=>{console.error(error.code==='EADDRINUSE'?'Port '+port+' is already in use. Close the other preview first.':error.message);process.exitCode=1;});

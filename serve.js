const PORTA=process.env.PORT||4178;
const http=require('http'),fs=require('fs'),path=require('path');
const T={
  '.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript',
  '.json':'application/json','.svg':'image/svg+xml','.png':'image/png',
  '.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.avif':'image/avif',
  '.gif':'image/gif','.ico':'image/x-icon',
  '.mp4':'video/mp4','.webm':'video/webm','.mov':'video/quicktime',
  '.woff2':'font/woff2','.woff':'font/woff'
};
const raiz=__dirname;
http.createServer((req,res)=>{
  let p=decodeURIComponent(req.url.split('?')[0]);
  if(p==='/')p='/index.html';
  const f=path.resolve(raiz,'.'+p);
  if(!f.startsWith(raiz)){res.writeHead(403);res.end('403');return;}
  fs.stat(f,(e,st)=>{
    if(e||!st.isFile()){res.writeHead(404);res.end('404');return;}
    const tipo=T[path.extname(f).toLowerCase()]||'application/octet-stream';
    // vídeo precisa de Range para o <video> conseguir buscar e tocar
    const faixa=req.headers.range;
    if(faixa&&/^video\//.test(tipo)){
      const m=/bytes=(\d*)-(\d*)/.exec(faixa)||[];
      const ini=m[1]?parseInt(m[1],10):0;
      const fim=m[2]?parseInt(m[2],10):st.size-1;
      if(ini>=st.size){res.writeHead(416,{'Content-Range':`bytes */${st.size}`});res.end();return;}
      res.writeHead(206,{
        'Content-Type':tipo,
        'Content-Range':`bytes ${ini}-${fim}/${st.size}`,
        'Accept-Ranges':'bytes',
        'Content-Length':fim-ini+1
      });
      fs.createReadStream(f,{start:ini,end:fim}).pipe(res);
      return;
    }
    res.writeHead(200,{'Content-Type':tipo,'Content-Length':st.size,'Accept-Ranges':'bytes'});
    fs.createReadStream(f).pipe(res);
  });
}).listen(PORTA,()=>console.log('http://localhost:'+PORTA));

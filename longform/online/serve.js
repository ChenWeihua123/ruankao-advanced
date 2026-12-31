// The deployment uses the existing Sites sign-in boundary. Only allow-listed content
// is served. A read-only release contains neither the publishing route nor a key.
const files = {}/*@files*/;
const awaiting = false/*@pending*/;
const prefix = 'library/v1/';
const message = (text, status) => new Response(text, {status, headers:{'content-type':'text/plain; charset=utf-8','cache-control':'no-store'}});
const unknown = () => message('没有找到这个学习资源。',404);
const partial = (spec, length) => {
  if (!spec) return null;
  const found = /^bytes=(\d*)-(\d*)$/i.exec(spec.trim());
  if (!found) return null; // Ignore multi-range requests. This origin only emits single-part responses.
  const [,start,end]=found;
  if (!start && !end) return false;
  const offset = start ? Number(start) : Math.max(0,length-Number(end));
  const last = start && end ? Math.min(Number(end),length-1) : length-1;
  if (!Number.isSafeInteger(offset)||!Number.isSafeInteger(last)||offset>=length||offset>last) return false;
  return {offset,length:last-offset+1};
};
/*@upload*/
export default {
  async fetch(request,env) {
    const url=new URL(request.url);
    let path;
    try { path=decodeURIComponent(url.pathname); } catch {return unknown();}
    if (awaiting && path.startsWith("/ingest/")) return await importer(request, env, path);
    if (request.method!=='GET' && request.method!=='HEAD')
      return new Response(null,{status:405,headers:{'allow':'GET, HEAD','cache-control':'no-store'}});
    const file=path==='/' ? 'index.html' : path.slice(1);
    if (!Object.hasOwn(files,file)) return unknown();
    const [digest,size,mime]=files[file], key=prefix+digest, tag='"'+digest+'"';
    const headers=new Headers({
      'content-type':mime,'accept-ranges':'bytes','etag':tag,
      'cache-control':file==='index.html'?'private, no-cache':'private, max-age=1800, must-revalidate',
      'x-content-type-options':'nosniff','x-robots-tag':'noindex, nofollow',
      'referrer-policy':'no-referrer'
    });
    if (url.searchParams.get('download')==='1' && /\.(mp4|srt|pdf)$/.test(file)){
      const title=encodeURIComponent(file.split('/').pop()).replace(/[()']/g,c=>'%'+c.charCodeAt(0).toString(16));
      headers.set('content-disposition',"attachment; filename*=UTF-8''"+title);
    }
    const noneMatch=request.headers.get('if-none-match');
    if(noneMatch && noneMatch.split(',').some(e=>e.trim().replace(/^W\//,'')===tag||e.trim()==='*'))
      return new Response(null,{status:304,headers});
    const ifRange=request.headers.get('if-range');
    const range=ifRange && tag!==ifRange ? null : partial(request.headers.get('range'),size);
    if (range===false) {
      headers.set('content-range','bytes */'+size);
      return new Response(null,{status:416,headers});
    }
    const head=request.method==='HEAD';
    let obj;
    try {
      obj=head ? await env.BUCKET.head(key) : await env.BUCKET.get(key,range?{range}:{});
    } catch {
      return message('暂时无法读取，请稍后重试。',503);
    }
    if (!obj || obj.size!==size || obj.customMetadata?.digest!==digest){
      if(awaiting && file==='index.html')return message('小签的项目课正在准备中，请稍后再来。',503);
      return unknown();
    }
    if (range) headers.set('content-range','bytes '+range.offset+'-'+(range.offset+range.length-1)+'/'+size);
    headers.set('content-length',String(range ? range.length : size));
    return new Response(head?null:obj.body,{headers,status:range?206:200});
  }
};

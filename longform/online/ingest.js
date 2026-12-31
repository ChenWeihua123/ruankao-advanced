// Only copied into a temporary owner-private upload revision. There is no delete,
// name selection or general-purpose write access. Parts must match the signed-off edit.
const assets = {}/*@parts*/;
const blockSize = 0/*@partSize*/;
const jsonResult=(payload,status=200)=>Response.json(payload,{status,headers:{'cache-control':'no-store'}});
async function importer(request,env,path) {
  const match=/^\/ingest\/([a-f0-9]{64})\/(stat|begin|put|finish|piece)$/.exec(path);
  if (!match || !env.LIBRARY_IMPORT || request.headers.get('X-Library-Import')!==env.LIBRARY_IMPORT ||
      !Object.hasOwn(assets,match[1]))return unknown();
  const [,digest,action]=match;
  const key=prefix+digest;
  const [size,parts]=assets[digest];
  const single=parts.length===1;
  const metadata={customMetadata:{digest}};
  const answer=async ()=>{
    const row=await env.BUCKET.head(key);
    return jsonResult({ok:row?.size===size&&row?.customMetadata?.digest===digest,size:row?.size||0});
  };
  const fail=(msg,status=400)=>jsonResult({error:msg},status);
  try{
    if (request.method==='GET' && action==='stat')return await answer();
    if (request.method!=='POST')return unknown();
    if (!single && action==='begin'){
      const up=await env.BUCKET.createMultipartUpload(key,metadata);
      return jsonResult({id:up.uploadId});
    }
    if (action==='put' && single || action==='piece' && !single) {
      const n=single?1:Number(request.headers.get('X-Part'));
      if (!Number.isInteger(n)||n<1||n>parts.length)return fail('index');
      const expect=n===parts.length?size-(n-1)*blockSize:blockSize;
      if (Number(request.headers.get('content-length'))!==expect)return fail('length');
      const body=await request.arrayBuffer();
      if(body.byteLength!==expect)return fail('body');
      const result=await crypto.subtle.digest('SHA-256',body);
      const hex=Array.from(new Uint8Array(result),v=>v.toString(16).padStart(2,'0')).join('');
      if (hex!==parts[n-1])return fail('content');
      if(single) {
        await env.BUCKET.put(key,body,{...metadata,sha256:result});
        return await answer();
      }
      const up=env.BUCKET.resumeMultipartUpload(key,request.headers.get('X-Upload'));
      return jsonResult(await up.uploadPart(n,body));
    }
    if (!single && action==='finish'){
      const n=Number(request.headers.get('content-length'));
      if(!n||n>32768)return fail('length');
      const tagged=await request.json();
      if(!Array.isArray(tagged)||tagged.length!==parts.length||
        !tagged.every((a,i)=>a.partNumber===i+1&&typeof a.etag==='string'&&a.etag.length<=128))return fail('tags');
      const up=env.BUCKET.resumeMultipartUpload(key,request.headers.get('X-Upload'));
      await up.complete(tagged);
      return await answer();
    }
    return unknown();
  }catch(e){return fail('storage '+action,502);}
}

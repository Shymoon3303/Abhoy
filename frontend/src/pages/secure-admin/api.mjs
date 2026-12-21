const base = 'http://127.0.0.1:5000/api/admin';
export async function adminRequest(path, {token,body,fetcher=fetch}={}) {
  const response=await fetcher(base+path,{
    method:body===undefined?'GET':'POST',
    cache:'no-store',credentials:'omit',redirect:'error',
    headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(token?{Authorization:'Bearer '+token}:{})},
    ...(body===undefined?{}:{body:JSON.stringify(body)})
  });
  let result;
  try {result=await response.json();} catch {throw new Error('Admin service unavailable.');}
  if(!response.ok||result.success!==true) {
    const error=new Error(result.error?.message||'Admin request failed.');
    error.status=response.status;throw error;
  }
  return result.data;
}

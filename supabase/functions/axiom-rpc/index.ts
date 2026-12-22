// Same public RPC and class/session checks as account.js. No privileged key.
const headers = {'Access-Control-Allow-Origin':'https://gim5.github.io',
  'Cache-Control':'no-store','Content-Type':'application/json'};
Deno.serve(async req => {
  const fail = (status:number) => new Response('null',{status,headers});
  if (req.method !== 'POST' || req.headers.get('origin') !== headers['Access-Control-Allow-Origin']) return fail(403);
  if (Number(req.headers.get('content-length')) > 1200000) return fail(413);
  let data;
  try { data = await req.json(); } catch { return fail(400); }
  if (!data || !['login','read','save','logout'].includes(data.op) ||
      typeof data.credential !== 'string' || !/^[a-f0-9]{64}$/.test(data.credential)) return fail(400);
  const {op,credential,version_no,payload} = data;
  const response = await fetch(Deno.env.get('SUPABASE_URL')+'/rest/v1/rpc/axiom',{
    method:'POST', headers:{apikey:'sb_publishable_J-S1OvN7j77lGQmT-cC76w_7koB7SQA','Content-Type':'application/json'},
    body:JSON.stringify({op,credential,version_no,payload}),redirect:'error'
  });
  if (!response.ok) return fail(response.status);
  return new Response(response.body,{headers});
});

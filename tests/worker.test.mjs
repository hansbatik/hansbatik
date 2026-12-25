import {test} from 'node:test'
import assert from 'node:assert/strict'
import app from '../worker/index.ts'
const env={SUPABASE_URL:'https://abcdefghijklmnopqrst.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_TEST'}
const run=(path,init={},config=env)=>app.fetch(new Request('https://test.invalid'+path,init),config)
const post={method:'POST',headers:{'content-type':'application/json',origin:'https://test.invalid','content-length':'2'},body:'{}'}
test('protected routes redirect without cookies',async()=>{
 for(const p of ['/admin','/admin/crm'])assert.equal((await run(p)).headers.get('location'),'/admin/login')
 assert.equal((await run('/api/session')).status,401)
})
test('no public signup or cross-site mutations',async()=>{
 assert.equal((await run('/api/signup',post)).status,404)
 assert.equal((await run('/api/login',{...post,headers:{...post.headers,origin:'https://else.invalid'}})).status,403)
 assert.equal((await run('/api/login')).status,405)
 assert.equal((await run('/api/login',post)).status,400)
})
test('missing bindings fail closed',async()=>assert.equal((await run('/api/catalog',{},{})).status,503))
test('catalog only requests public fields',async t=>{
 t.mock.method(globalThis,'fetch',async url=>{
  const u=new URL(url)
  assert.equal(u.searchParams.get('select'),'code,name,slug')
  assert.equal(u.searchParams.get('or'),'(name.ilike.*Tas*,code.ilike.*Tas*)')
  return Response.json([])
 })
 assert.equal((await run('/api/catalog?q=Tas%25%29')).status,200)
})
test('valid user without admin role rejected',async t=>{
 t.mock.method(globalThis,'fetch',async url=>Response.json(url.includes('/rpc/')?false:{}))
 const r=await run('/api/session',{headers:{cookie:'__Host-hans=test'}})
 assert.equal(r.status,401)
 assert.match(r.headers.get('set-cookie'),/Max-Age=0/)
})
test('login with verified role returns only a protected cookie',async t=>{
 t.mock.method(globalThis,'fetch',async url=>Response.json(url.includes('/token')?{access_token:'SAMPLE',expires_in:600}:true))
 const r=await run('/api/login',{...post,body:JSON.stringify({email:'test@example.invalid',password:'dummy'})})
 assert.equal(r.status,200)
 assert.match(r.headers.get('set-cookie'),/SameSite=Strict; Secure; HttpOnly/)
 assert.equal((await r.text()).includes('SAMPLE'),false)
})
test('do not follow upstream redirects with credentials',async t=>{
 t.mock.method(globalThis,'fetch',async (url,init)=>{
  assert.equal(init.redirect,'manual')
  assert.ok(url.includes('categories.slug=eq.aksesori'))
  return Response.redirect('https://example.invalid',302)
 })
 const r=await run('/api/catalog?q=aksesoris')
 assert.equal(r.status,503)
 assert.equal(r.headers.get('location'),null)
 assert.equal(fetch.mock.calls[0].error,undefined)
})
test('logout clears the session and prevents caching even without a cookie', async () => {
  const result = await run('/api/logout', post)
  assert.equal(result.status, 200)
  assert.equal(result.headers.get('cache-control'), 'no-store')
  assert.match(result.headers.get('set-cookie'), /^__Host-hans=; .*Secure; HttpOnly; Path=\/; Max-Age=0$/)
  assert.deepEqual(await result.json(), {ok: true})
})

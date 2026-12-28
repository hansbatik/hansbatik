import test from 'node:test'
import assert from 'node:assert/strict'
import { currentRating, refreshRating } from '../worker/googleRating.ts'

function fixture(t) {
  let value
  const kv = {
    async get(key) { assert.equal(key,'summary:123'); return value },
    async put(key, text, options) {
      assert.equal(key,'summary:123')
      assert.equal(options.expirationTtl,172800)
      value = JSON.parse(text)
    },
  }
  const env = {GBP_PUBLIC_SUMMARY:'approved', GBP_LOCATION_ID:'123', GBP_RATING:kv,
    GBP_CLIENT_ID:'client', GBP_CLIENT_SECRET:'secret', GBP_REFRESH_TOKEN:'refresh'}
  const data = {name:'locations/123/reviewSummary',averageRating:4.7,reviewCount:157,ignored:'private'}
  const calls = t.mock.method(globalThis,'fetch',async (url,init)=>{
    assert.equal(init.redirect,'error')
    if (url==='https://oauth2.googleapis.com/token'){
      assert.equal(init.body.get('refresh_token'),'refresh')
      return Response.json({access_token:'temporary'})
    }
    assert.equal(url,'https://businessprofilereviews.googleapis.com/v1alpha/locations/123/reviewSummary')
    assert.equal(init.headers.Authorization,'Bearer temporary')
    return Response.json(data)
  })
  return { env, data, calls, kv }
}

test('no calls or live values without full setup and public display approval', async t=>{
  const {env,calls} = fixture(t)
  for (const key of Object.keys(env)){
    const partial = {...env,[key]:undefined}
    await refreshRating(partial)
    assert.equal(await currentRating(partial),undefined)
  }
  assert.equal(calls.mock.callCount(),0)
})
test('one scheduled read, no visitor calls, public numbers only, Jakarta date, expires',async t=>{
  const {env,calls,kv} = fixture(t)
  const now = Date.parse('2026-12-27T18:00:00.000Z')
  t.mock.method(Date,'now',()=>now)
  await refreshRating(env)
  const cached=await kv.get('summary:123')
  assert.deepEqual(cached,{averageRating:4.7,reviewCount:157,checked:now})
  assert.deepEqual(await currentRating(env),{score:'4,7',count:157,asOf:'28 Desember 2026'})
  cached.checked-=172800000
  assert.equal(await currentRating(env),undefined)
  assert.equal(calls.mock.callCount(),2)
})
test('invalid responses and wrong location never replace the last good result',async t=>{
  const {env,data,kv} = fixture(t)
  await refreshRating(env)
  const original = await currentRating(env)
  for(const patch of [{averageRating:5.5},{averageRating:0,reviewCount:0},{reviewCount:-1},{reviewCount:1.5},{name:'locations/999/reviewSummary'}]){
    const saved={...data}
    Object.assign(data,patch)
    await assert.rejects(refreshRating(env),/Unexpected/)
    assert.deepEqual(await currentRating(env),original)
    Object.assign(data,saved)
  }
  kv.get=async()=>{throw Error('quota')}
  assert.equal(await currentRating(env),undefined)
})

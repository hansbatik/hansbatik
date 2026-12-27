export type ListName = 'favorit' | 'riwayat'
export const storageKeys = {favorit:'hans.favorit.v1',riwayat:'hans.riwayat.v1'}
export function parseList(raw:string|null):string[]{
 try {
  const list:unknown=JSON.parse(raw || '[]')
  return Array.isArray(list)?[...new Set<string>(list.filter(x=>typeof x==='string' && /^[a-z0-9][a-z0-9-]{0,119}$/.test(x)))]:[]
 }catch{return []}
}
export function nextList(list:string[],slug:string,key:ListName){
 const others=list.filter(x=>x!==slug)
 if(key==='riwayat')return [slug,...others].slice(0,12)
 return others.length===list.length?[slug,...others]:others
}

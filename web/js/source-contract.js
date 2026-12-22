// source-contract.js | backup.js의 출처 계약. 가져온 자료는 검증 대기만 허용하며 URL을 요청하지 않는다.
const fields='id schemaVersion patchId type status product region device url title summary excerptLocation publishedAt effectiveAt expiresAt retrievedAt createdAt updatedAt'.split(' ');
const types=['official-rule','official-patch','official-control','observation','community'];
const key=value=>typeof value==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,95}$/.test(value);
const plain=(value,max)=>typeof value==='string'&&value.trim()!==''&&value.length<=max&&!/[<>\u0000-\u001f]/.test(value);
function utc(value){
  return typeof value==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)
    &&Number.isFinite(Date.parse(value))&&new Date(value).toISOString()===value;
}

export function validSource(row){
  if(!row||typeof row!=='object'||Array.isArray(row)||Object.keys(row).length!==fields.length||
    !fields.every(k=>Object.hasOwn(row,k)))return false;
  if(row.schemaVersion!==1||!key(row.id)||!(row.patchId===null||key(row.patchId))||
    row.status!=='pending'||!types.includes(row.type)||row.product!=='FC Online'||row.region!=='KR'||
    ![null,'keyboard','gamepad'].includes(row.device))return false;
  if(!plain(row.title,200)||!plain(row.summary,1000)||!plain(row.excerptLocation,300))return false;
  if(![row.createdAt,row.updatedAt,row.retrievedAt].every(utc)||row.createdAt>row.updatedAt||
    ![row.publishedAt,row.effectiveAt,row.expiresAt].every(t=>t===null||utc(t)))return false;
  if(row.expiresAt&&row.effectiveAt&&row.expiresAt<=row.effectiveAt)return false;
  if(row.url===null)return row.type==='observation';
  if(!plain(row.url,2048)||!row.url.startsWith('https://'))return false;
  try{
    const u=new URL(row.url);
    if(u.username||u.password||u.port)return false;
    return !row.type.startsWith('official-')||u.hostname==='fconline.nexon.com';
  }catch{return false}
}

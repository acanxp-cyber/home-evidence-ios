export const fileToData = (file:File) => new Promise<string>((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result as string);r.onerror=reject;r.readAsDataURL(file);});
export async function hashFile(file:File){const hash=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());return Array.from(new Uint8Array(hash)).map(b=>b.toString(16).padStart(2,'0')).join('');}
export const formatBytes=(n?:number)=>n===undefined?'—':n<1024?`${n} B`:n<1024*1024?`${(n/1024).toFixed(1)} KB`:`${(n/1024/1024).toFixed(1)} MB`;
export const shortHash=(hash?:string)=>hash?`${hash.slice(0,10)}…${hash.slice(-6)}`:'Pending export hash';

// Arma turno/index.html con el contenido cifrado (AES-256-GCM, clave derivada con PBKDF2).
// Uso: CLAVE='...' node turno/cifrar.mjs <carpeta con el index.html original y sus .js>
// Ni el original ni la clave van en el repositorio: es público.
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {webcrypto as c} from 'node:crypto';
const dir=process.argv[2],clave=(process.env.CLAVE||'').toLowerCase().replace(/[^a-z0-9]/g,'');
if(!dir||clave.length<16)throw new Error('Falta la carpeta, o la clave tiene menos de 16 letras y números');
const html=readFileSync(join(dir,'index.html'),'utf8').replace(/<script src="([\w-]+\.js)"><\/script>/g,(_,f)=>`<script>${readFileSync(join(dir,f),'utf8')}</script>`);
const VUELTAS=600000,sal=c.getRandomValues(new Uint8Array(16)),iv=c.getRandomValues(new Uint8Array(12));
const base=await c.subtle.importKey('raw',new TextEncoder().encode(clave),'PBKDF2',false,['deriveKey']);
const llave=await c.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:sal,iterations:VUELTAS},base,{name:'AES-GCM',length:256},false,['encrypt']);
const datos=new Uint8Array(await c.subtle.encrypt({name:'AES-GCM',iv},llave,new TextEncoder().encode(html)));
const b64=x=>Buffer.from(x).toString('base64');
const plantilla=readFileSync(new URL('./entrada.html',import.meta.url),'utf8');
writeFileSync(new URL('./index.html',import.meta.url),plantilla.replace('/*DATOS*/null',()=>JSON.stringify({v:VUELTAS,s:b64(sal),i:b64(iv),d:b64(datos)})));

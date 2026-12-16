import {cp,mkdir} from 'node:fs/promises';
await mkdir('public/font',{recursive:true});
await cp('node_modules/@coderline/alphatab/dist/font','public/font',{recursive:true});

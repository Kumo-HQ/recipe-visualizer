import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const root=new URL('../../../',import.meta.url),out=new URL('./runtime/',import.meta.url);
const check=process.argv.includes('--check');
if(!check)mkdirSync(out,{recursive:true});
for(const name of ['schema','core']){
 const source=readFileSync(new URL('src/'+name+'.ts',root),'utf8').replace(/from '\.\/schema'/g,"from './schema.ts'");
 const target=new URL(name+'.ts',out);
 if(check){if(readFileSync(target,'utf8')!==source)throw Error('Stale skill runtime: '+name);}
 else writeFileSync(target,source);
}

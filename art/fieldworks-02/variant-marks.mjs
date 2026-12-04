import {readFile,writeFile} from 'node:fs/promises'
const variants={}
for(const [key,name] of Object.entries({linen:'Sailcloth bolt',salt:'Pan-cut crystals',resin:'Amber pitch',coil:'Spliced hawser'})){
  const source=await readFile(new URL('../fieldworks-01/icons/'+key+'.svg',import.meta.url),'utf8')
  variants['fieldworks-'+key]={name,group:'Fieldworks prints',art:source.match(/<g\b[\s\S]*<\/g>/)[0]}
}
await writeFile(new URL('../../world/fieldworks-marks.js',import.meta.url),'// Generated from the four original Fieldworks 01 SVG masters.\nexport const prints='+JSON.stringify(variants,null,2)+'\n')

// Run against one rebuilt candidate. Each gate owns and disposes its storage and browsers.
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('../',import.meta.url))
const kit=process.argv[2]??'outputs/windows-playtest/editions/d085ef00ff62/Crownreach-Windows-x64.zip'
const checks=[
  ['Build unified Worker','scripts/build-sites.mjs','--unified'],
  ['First landfall, legacy room and solo rollback','tests/unified-package.mjs','--first-watch'],
  ['Earlier shared world, read-only reopen','tests/kit-save-reopen.mjs','--candidate-read-only',kit],
  ['Storm-held barge, chart navigation and late carrier','tests/slip-company.mjs','--navigation'],
  ['Cut supply, priced alternate and newcomer privacy','tests/crowded-standards.mjs','--crossing'],
  ['Trade review, cancel and confirm across input modes','tests/chart-booking-access.mjs'],
  ['Return to a pending, missed or paid pitch bid','tests/return-pitch-bid.mjs']
]
for(const [label,script,...args] of checks){
  console.log('\n'+label)
  const result=spawnSync(process.execPath,[script,...args],{cwd:root,stdio:'inherit'})
  if(result.error)throw result.error
  if(result.status!==0)process.exit(result.status??1)
}
console.log('\nAll six current-board checks passed.')

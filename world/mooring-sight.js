// Portable coast surveyor's diopter. +Z faces the captain. The open sight is the
// catalogue pose. Only the existing mooring comparison supplies the crossed state.
export function drawMooringSight(beam, crossed = false) {
  const timber = '#916941', patina = '#4c7470', brass = '#dcaf63'
  for (const side of [-1, 1]) {
    beam([side*.22,0,.14], [side*.08,.45,0], .036, timber)
    beam([side*.22,0,-.19], [side*.08,.45,0], .036, timber)
  }
  beam([-.22,.39,0],[.22,.39,0],.045,patina)
  const at = i => [Math.cos(i*Math.PI/6)*.207,.625+Math.sin(i*Math.PI/6)*.207,.024]
  for (let i=0; i<12; i++) beam(at(i),at(i+1),.031,i<6?brass:timber)
  // A forward sight blade and tail make the direction readable in three quarters.
  beam([0,.395,-.245],[0,.395,.255],.034,patina)
  beam([0,.395,-.232],[0,.54,-.232],.021,brass)
  beam([0,.395,.24],[0,.478,.24],.022,brass)
  if (crossed) for (const side of [-1,1])
    beam([-.142,.625-side*.14,.056],[.142,.625+side*.14,.056],.027,'#96523d')
}

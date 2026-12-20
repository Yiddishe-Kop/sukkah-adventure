// Score discoveries once per level. Coins spent on food or at the lamb
// market don't lower the score, and returning to a flag can't farm points.
export function levelPoints(g){
  let points=g.won?500:0
  for(const flag of g.flags)if(flag)points+=50
  for(const item of g.prizes){
    if(!item.taken)continue
    if(item.kind==='coin')points+=10
    else if(item.kind==='fruit'||item.kind==='decoration')points+=100
    else points+=25
  }
  if(g.course){
    for(const site of g.course.stations)if(!site.finish&&g.done[site.id]!=null)points+=50
  }else{
    if(g.jug)points+=50
    if(g.water||g.watered)points+=50
    if(g.watered)points+=50
    if(g.harvest)points+=50
    if(g.rope)points+=50
    if(g.chest)points+=100
  }
  return points
}

/** Option 2: rounded seasonal outline and a light inset rim, in source SVG units. */
export const WEEKEND_FRAME_COLORS = Object.freeze({
  host: '#b5531b', vinter: '#487b91', var: '#668044', sommar: '#b17c2b',
});
export function getWeekendFrame(viewBox) {
  const values = typeof viewBox === 'string' ? viewBox.trim().split(/\s+/).map(Number) : [];
  if(values.length!==4 || !values.every(Number.isFinite) || values[2]<=0 || values[3]<=0)throw Error('Ogiltig bildyta');
  const [left,top,width,height]=values;
  const outer={x:left+width*.018,y:top+height*.055,width:width*.964,height:height*.89,rx:height*.89*.22};
  const border=height*.012, rim=height*.015;
  const inset=(r,n)=>({x:r.x+n,y:r.y+n,width:r.width-2*n,height:r.height-2*n,rx:Math.max(0,r.rx-n)});
  return {outer,inner:inset(outer,border),picture:inset(outer,border+rim)};
}

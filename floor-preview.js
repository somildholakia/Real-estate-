const fixtures=[{x:.28,y:.35,w:.74,d:1.95,h:.38,color:"#6b849e"},{x:5.05,y:.31,w:1.85,d:.44,h:.63,color:"#bb9980"},{x:5.55,y:1.9,w:1.45,d:.44,h:.46,color:"#c1a68e"},{x:6.45,y:4.28,w:.78,d:.43,h:.26,color:"#758ba0"}];
const SVG = "http://www.w3.org/2000/svg";
const PLAN = [
  { name:"Living", desc:"The main gathering space sits beside the kitchen.", x:0, y:0, w:4.2, d:3.15, color:"#b2c8dd" },
  { name:"Kitchen", desc:"The kitchen opens toward the terrace.", x:4.2, y:0, w:3.6, d:3.15, color:"#e1c4a6" },
  { name:"Entry", desc:"The entry connects to the gathering spaces.", x:0, y:3.15, w:4.2, d:1.95, color:"#dde7ef" },
  { name:"Terrace", desc:"The garden terrace adjoins the kitchen and entry side in this sketch.", x:4.2, y:3.15, w:3.6, d:1.95, color:"#a9bed2" }
];
const make=(name,attrs={},content='')=>{const el=document.createElement(name);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(content)el.textContent=content;return el;};
const svg=(name,attrs={},content='')=>{const el=document.createElementNS(SVG,name);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(content)el.textContent=content;return el;};
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const DEFAULT_ANGLE=Math.PI/4;
const roomCorners=room=>[[room.x,room.y],[room.x+room.w,room.y],[room.x+room.w,room.y+room.d],[room.x,room.y+room.d]];
function projector(angle,zoom){
  const cos=Math.cos(angle),sin=Math.sin(angle),scale=38*zoom;
  return (x,y,z=0)=>{
    const a=x-3.9,b=y-2.55,u=a*cos-b*sin,v=a*sin+b*cos;
    return [260+u*scale,157+v*scale*.53-z*scale];
  };
}
function polygon(points,fill,stroke="#31495f"){
  return svg('polygon',{points:points.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' '),fill,stroke,'stroke-width':'1.5','stroke-linejoin':'round'});
}
export function mountFloorPreview(target, { inline = false } = {}){
  const wrap=make(inline?'div':'details',{class:inline?'floor-preview floor-preview-inline':'amenity-panel floor-preview'}), summary=make('summary',{},'Explore an illustrative 3D floor plan');
  const figure=make('figure'), lead=make('figcaption',{},inline?'Ground floor · Illustrative only':'Ground-floor sketch for the Willow Ridge House. Illustrative only; not scaled, measured, or a construction plan.');
  const panel=make('div',{class:'floor-figure'});
  const plot=svg('svg',{viewBox:inline?'0 22 520 272':'0 0 520 320',role:'img','aria-label':'Rotatable 3D floor arrangement with entry, living area, kitchen and terrace'});
  const controls=make('div',{class:'floor-controls','aria-label':'Floor plan controls'}), live=make('p',{role:'status',class:'floor-status'},'Original view. Drag the illustration or use the controls.');
  const text=make('ul',{class:'floor-key'});
  for(const room of PLAN){const li=make('li');li.append(make('strong',{},room.name+': '),document.createTextNode(room.desc));text.append(li);}
  const scene=svg('g');plot.append(scene);panel.append(plot);
  const legend=make('details',{class:'floor-inline-legend'});
  if(inline){legend.append(make('summary',{},'Read the room plan'),text);figure.append(panel,controls,live,lead,legend);wrap.append(figure);}
  else{figure.append(lead,panel,controls,live,text);wrap.append(summary,figure);}
  target.append(wrap);
  let angle=DEFAULT_ANGLE,zoom=1,startX=null,startAngle=angle;
  let buttons=[];
  const draw=()=>{
    const project=projector(angle,zoom);
    scene.replaceChildren();
    const base=[[0,0],[7.8,0],[7.8,5.1],[0,5.1]];
    const faces=base.map((from,i)=>{
      const to=base[(i+1)%4],p=project(...from),q=project(...to);
      return {depth:(p[1]+q[1])/2,points:[p,q,project(...to,-.38),project(...from,-.38)]};
    }).sort((a,b)=>a.depth-b.depth);
    for(const face of faces.slice(-2))scene.append(polygon(face.points,'#627c97'));
    const labels=[];
    for(const room of PLAN){
      scene.append(polygon(roomCorners(room).map(c=>project(...c)),room.color));
      const [cx,cy]=project(room.x+room.w/2,room.y+room.d/2,.05);
      labels.push(svg('text',{x:cx.toFixed(2),y:cy.toFixed(2),fill:'#203c56',stroke:'#f2f5fa','stroke-width':'2.5','paint-order':'stroke','stroke-linejoin':'round','text-anchor':'middle','dominant-baseline':'central','font-size':'15','font-weight':'700'},room.name));
    }
    for(const f of fixtures){
      const ring=roomCorners(f), edges=ring.map((from,i)=>{
        const to=ring[(i+1)%4],p=project(...from),q=project(...to);
        return {depth:(p[1]+q[1])/2,points:[p,q,project(...to,f.h),project(...from,f.h)]};
      }).sort((a,b)=>a.depth-b.depth);
      for(const edge of edges.slice(-2))scene.append(polygon(edge.points,'#556d87','#30495e'));
      scene.append(polygon(ring.map(c=>project(...c,f.h)),f.color,'#30495e'));
    }
    for(const [start,end] of [[[0,0],[7.8,0]],[[0,0],[0,5.1]]]){
      scene.append(polygon([project(...start,.16),project(...end,.16),project(...end),project(...start)],'#e8eef5'));
    }
    scene.append(...labels);
    if(buttons.length){buttons[2].disabled=zoom>=1.38;buttons[3].disabled=zoom<=.72;}
  };
  const controlsSpec=[
    ['Rotate left',()=>{angle-=Math.PI/8;}],['Rotate right',()=>{angle+=Math.PI/8;}],
    ['Zoom in',()=>{zoom=clamp(Math.round((zoom+.14)*100)/100,.72,1.38);}],
    ['Zoom out',()=>{zoom=clamp(Math.round((zoom-.14)*100)/100,.72,1.38);}],
    ['Reset view',()=>{angle=DEFAULT_ANGLE;zoom=1;}]
  ];
  const report=(reset=false)=>{const rotation=Math.round((angle-DEFAULT_ANGLE)*180/Math.PI);live.textContent=(reset?'Original view. ':'Rotation: '+((rotation%360+360)%360)+'°. ')+'Zoom: '+Math.round(zoom*100)+'%.';};
  const symbols=['↶','↷','+','−','⟲'];
  buttons=controlsSpec.map(([label,action],index)=>{const b=make('button',{class:'outline',type:'button','aria-label':label,title:label},inline?symbols[index]:label);b.onclick=()=>{action();draw();report(label==='Reset view');};controls.append(b);return b;});
  plot.addEventListener('pointerdown',e=>{if(e.isPrimary===false||e.button>0)return;startX=e.clientX;startAngle=angle;plot.setPointerCapture?.(e.pointerId);});
  plot.addEventListener('pointermove',e=>{if(startX===null||e.isPrimary===false)return;angle=startAngle+(e.clientX-startX)*.016;draw();});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])plot.addEventListener(event,()=>{if(startX!==null&&angle!==startAngle)report();startX=null;});
  function initialize(){if(scene.childElementCount)return;if(typeof plot.createSVGPoint==='function'){draw();}else{panel.hidden=true;controls.hidden=true;if(inline){live.classList.add('floor-status-visible');legend.open=true;}live.textContent='Interactive diagram unavailable. The text plan is below.';}}
  if(inline)initialize();else wrap.addEventListener('toggle',()=>{if(wrap.open)initialize();});
}

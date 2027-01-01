// Plain drawing of a traction device (extender), device only. Part numbers: 1 base ring, 2 rods with screws, 3 front support, 4 soft strap.
export const EXT=[
['Before you start',[],'Only with a soft penis, never during an erection. Skin clean, dry and without sores. Read the leaflet of your own device: models differ, and the leaflet and your urologist come before this drawing.'],
['Base ring',[1],'The ring goes on first and rests against the body. It must sit loosely: no skin or hair caught, no pinching.'],
['Front support and strap',[3,4],'The padded support sits just behind the head. Close the strap so that it holds but does not squeeze. The colour must stay normal.'],
['Set the pull',[2],'Lengthen both rods equally, a little at a time, until you feel a light pull. The device points straight. More pull is not better, and pain means too much.'],
['While you wear it',[],'The time depends on the device: from 30 minutes a day to several hours. Start short. Take it off often to check colour and feeling, and never sleep with it.'],
['Take it off',[2,4,1],'Shorten the rods first, then open the strap, then take off the ring. Light redness should go away within minutes. Wash and dry the device.']];
export function device(on,long){const N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg'),e=(t,a,x)=>{const k=document.createElementNS(N,t);for(const i in a)k.setAttribute(i,a[i]);if(x!=null)k.textContent=x;s.append(k)};s.setAttribute('viewBox','0 0 340 200');s.setAttribute('role','img');s.setAttribute('aria-label','Drawing of the device: base ring at the body, two rods, front support with strap');s.style.cssText='width:100%;max-width:420px;display:block;margin:10px auto';
  const c=n=>on.includes(n)?'var(--act)':'var(--mute)',o=n=>!on.length||on.includes(n)?1:.45,X=long?262:236;
  e('rect',{x:0,y:20,width:40,height:150,fill:'var(--soft)'});e('line',{x1:40,x2:40,y1:20,y2:170,stroke:'var(--mute)','stroke-width':2});e('text',{x:20,y:100,'text-anchor':'middle',transform:'rotate(-90 20 100)'},'Body');
  e('line',{x1:40,x2:X+34,y1:95,y2:95,stroke:'var(--mute)','stroke-width':1.5,'stroke-dasharray':'5 5'});
  for(const y of[56,134]){e('line',{x1:62,x2:X,y1:y,y2:y,stroke:c(2),'stroke-width':6,'stroke-linecap':'round',opacity:o(2)});e('rect',{x:112,y:y-9,width:22,height:18,rx:3,fill:c(2),opacity:o(2)});for(const x of[118,123,128])e('line',{x1:x,x2:x,y1:y-9,y2:y+9,stroke:'var(--bg)','stroke-width':1.5})}
  e('ellipse',{cx:56,cy:95,rx:13,ry:50,fill:'none',stroke:c(1),'stroke-width':9,opacity:o(1)});
  e('path',{d:`M${X} 50V68Q${X-16} 95 ${X} 122V140`,fill:'none',stroke:c(3),'stroke-width':10,'stroke-linecap':'round','stroke-linejoin':'round',opacity:o(3)});
  e('path',{d:`M${X+2} 68Q${X+26} 95 ${X+2} 122`,fill:'none',stroke:on.includes(4)?'var(--sun)':'var(--mute)','stroke-width':7,'stroke-linecap':'round',opacity:o(4)});
  if(on.length===1&&on[0]===2)for(const y of[34,156]){e('path',{d:`M150 ${y}H${X-14}m-9 -6l9 6l-9 6`,fill:'none',stroke:'var(--act)','stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'})}
  e('text',{x:56,y:190,'text-anchor':'middle'},'1 Ring');e('text',{x:135,y:190,'text-anchor':'middle'},'2 Rods');e('text',{x:X-14,y:190,'text-anchor':'middle'},'3 Support');e('text',{x:X+28,y:78},'4 Strap');return s}

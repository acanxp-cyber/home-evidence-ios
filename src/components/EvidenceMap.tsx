import { useEffect, useRef, useState } from 'react';
import { Camera, Check, MapPin, Move, RotateCcw } from 'lucide-react';
import type { EvidenceItem, FloorplanLayout, FloorRoom } from '../types';
import { arrangeRooms } from '../lib/floorplan';
import { translateText } from '../lib/i18n';

interface Props { items:EvidenceItem[]; selected:string; language:string; translateUI?:(text:string)=>string; layout:FloorplanLayout; onSelect:(item:EvidenceItem)=>void; onLayoutChange:(layout:FloorplanLayout)=>void; }
type Drag={id:string;dx:number;dy:number;moved:boolean;originX:number;originY:number};
const matches=(item:EvidenceItem,room:FloorRoom)=>{
  const value=item.room.toLowerCase(),label=room.label.toLowerCase();
  return value===label||(room.type==='Living'&&value==='living')||(room.type==='Bathroom'&&room.label==='Bathroom 1'&&value==='bath')||(room.type==='Bedroom'&&room.label==='Bedroom 1'&&value==='bedroom');
};
const roomColor=(type:FloorRoom['type'])=>type==='Bedroom'?'#e8eee7':type==='Bathroom'?'#e5eeef':type==='Kitchen'?'#f0ecdf':type==='Living'?'#edf0e7':type==='Outdoor'?'#e3eee3':'#f1f1eb';
export default function EvidenceMap({items,selected,language,translateUI,layout,onSelect,onLayoutChange}:Props){
  const ui=(text:string)=>translateUI?translateUI(text):translateText(language,text);
  const [editing,setEditing]=useState(false);
  const [positions,setPositions]=useState<FloorRoom[]>(layout.rooms);
  const positionsRef=useRef(positions);
  const dragRef=useRef<Drag|null>(null);
  const svgRef=useRef<SVGSVGElement>(null);
  useEffect(()=>{setPositions(layout.rooms);positionsRef.current=layout.rooms;},[layout.rooms]);
  const active=items.find(e=>e.id===selected)||items[0];
  const canvasHeight=Math.max(540,...positions.map(r=>r.y+r.h+50));
  const commit=(rooms:FloorRoom[])=>onLayoutChange({...layout,rooms,updatedAt:new Date().toISOString()});
  const svgPoint=(e:React.PointerEvent)=>{const svg=svgRef.current!;const point=svg.createSVGPoint();point.x=e.clientX;point.y=e.clientY;const matrix=svg.getScreenCTM();return matrix?point.matrixTransform(matrix.inverse()):{x:0,y:0};};
  const startDrag=(e:React.PointerEvent<SVGGElement>,room:FloorRoom)=>{
    if(!editing)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);const p=svgPoint(e);dragRef.current={id:room.id,dx:p.x-room.x,dy:p.y-room.y,moved:false,originX:room.x,originY:room.y};
  };
  const moveDrag=(e:React.PointerEvent<SVGSVGElement>)=>{
    const drag=dragRef.current;if(!drag||!editing)return;const room=positionsRef.current.find(r=>r.id===drag.id);if(!room)return;const p=svgPoint(e);const grid=layout.gridSize||20;
    let x=Math.max(40,Math.round((p.x-drag.dx)/grid)*grid),y=Math.max(40,Math.round((p.y-drag.dy)/grid)*grid);
    x=Math.min(x,940-room.w);y=Math.min(y,canvasHeight-40-room.h);
    const others=positionsRef.current.filter(r=>r.id!==room.id);const snap=(value:number,candidates:number[])=>candidates.reduce((best,c)=>Math.abs(c-value)<Math.abs(best-value)?c:best,value);
    const xCandidates=others.flatMap(r=>[r.x,r.x+r.w,r.x-room.w,r.x+r.w-room.w]);const yCandidates=others.flatMap(r=>[r.y,r.y+r.h,r.y-room.h,r.y+r.h-room.h]);
    const nearX=xCandidates.filter(v=>Math.abs(v-x)<=12),nearY=yCandidates.filter(v=>Math.abs(v-y)<=12);if(nearX.length)x=snap(x,nearX);if(nearY.length)y=snap(y,nearY);
    const next=positionsRef.current.map(r=>r.id===room.id?{...r,x,y}:r);positionsRef.current=next;setPositions(next);drag.moved=true;
  };
  const endDrag=()=>{const drag=dragRef.current;if(drag?.moved){const room=positionsRef.current.find(r=>r.id===drag.id);const collision=room&&positionsRef.current.some(r=>r.id!==drag.id&&room.x<r.x+r.w&&room.x+room.w>r.x&&room.y<r.y+r.h&&room.y+room.h>r.y);const next=collision?positionsRef.current.map(r=>r.id===drag.id?{...r,x:drag.originX,y:drag.originY}:r):positionsRef.current;positionsRef.current=next;setPositions(next);commit(next);}dragRef.current=null;};
  const autoArrange=()=>{const rooms=arrangeRooms(positionsRef.current);positionsRef.current=rooms;setPositions(rooms);commit(rooms);};
  const applySort=(mode:NonNullable<FloorplanLayout['sortMode']>)=>{
    const walkthrough=(room:FloorRoom)=>{const outdoor=['Front yard & facade','Roof & exterior walls','Backyard & drainage','Driveway & garage','Deck, fence & gates','Outdoor systems'];const number=Number(room.label.match(/\d+/)?.[0]||0);return room.type==='Entry'?0:room.type==='Living'?10:room.type==='Kitchen'?20:room.type==='Bedroom'?30+number:room.type==='Bathroom'?60+number:room.type==='Utility'?80:100+outdoor.indexOf(room.label);};
    const completion=(room:FloorRoom)=>{const records=items.filter(i=>matches(i,room));return records.length?records.filter(i=>i.moveInImage).length/records.length:1;};
    const sorted=[...positionsRef.current].sort((a,b)=>mode==='roomType'?a.type.localeCompare(b.type)||a.label.localeCompare(b.label,undefined,{numeric:true}):mode==='missingFirst'?completion(a)-completion(b)||walkthrough(a)-walkthrough(b):walkthrough(a)-walkthrough(b));
    const rooms=arrangeRooms(sorted);positionsRef.current=rooms;setPositions(rooms);onLayoutChange({...layout,sortMode:mode,rooms,updatedAt:new Date().toISOString()});
  };
  return <div className="evidence-map-layout"><section className="floorplan-card"><header><div><span className="eyebrow">{ui('DYNAMIC 2D EVIDENCE MAP · NOT TO SCALE')}</span><h2>{ui('Room layout & evidence coverage')}</h2></div><div className="floorplan-actions"><span>{items.filter(e=>e.moveInImage).length}/{items.length} {ui('captured')}</span><select aria-label="Room sorting" value={layout.sortMode||'walkthrough'} onChange={e=>applySort(e.target.value as NonNullable<FloorplanLayout['sortMode']>)}><option value="walkthrough">{ui('Walkthrough order')}</option><option value="roomType">{ui('Room type')}</option><option value="missingFirst">{ui('Missing evidence first')}</option></select><button className="btn btn-ghost" onClick={autoArrange}><RotateCcw size={14}/> {ui('Auto arrange')}</button><button className={`btn ${editing?'btn-primary':'btn-secondary'}`} onClick={()=>setEditing(v=>!v)}><Move size={14}/>{editing?ui('Done arranging'):ui('Arrange rooms')}</button></div></header>
    <div className="layout-hint"><Move size={15}/><span>{editing?ui('Drag any room module. Edges magnetically align and movement snaps to a 20 px grid.'):ui('Select “Arrange rooms” to edit the layout. Evidence remains bound to its room.')}</span><strong>{language==='zh-CN'?`${layout.bedrooms} 卧室 · ${layout.bathrooms} 卫生间`:`${layout.bedrooms} bed · ${layout.bathrooms} bath`} · {positions.length} {ui('modules')}</strong></div>
    <svg ref={svgRef} className={`floorplan editable ${editing?'is-editing':''}`} viewBox={`0 0 980 ${canvasHeight}`} role="img" aria-label="Draggable room layout with evidence markers" onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}>
      <defs><pattern id="layout-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#dfe5dd" strokeWidth=".65"/></pattern></defs>
      <rect width="980" height={canvasHeight} fill="#f6f7f2"/><rect x="20" y="20" width="940" height={canvasHeight-40} rx="7" fill="url(#layout-grid)" stroke="#38584b" strokeWidth="3"/>
      {positions.map(room=>{const roomItems=items.filter(item=>matches(item,room));const captured=roomItems.filter(e=>e.moveInImage).length;return <g key={room.id} className={`room-module ${dragRef.current?.id===room.id?'dragging':''}`} transform={`translate(${room.x} ${room.y})`} onPointerDown={e=>startDrag(e,room)}>
        <rect width={room.w} height={room.h} rx="5" fill={roomColor(room.type)} stroke="#526d60" strokeWidth="2.5"/>
        <path d={`M0 34H${room.w}`} stroke="#a4b3a9" strokeWidth="1"/><text x="14" y="22" fill="#395448" fontSize="12" fontWeight="700" letterSpacing=".6">{language==='en'?room.label.toUpperCase():ui(room.label).toUpperCase()}</text><text x={room.w-12} y="22" textAnchor="end" fill="#6a7b71" fontSize="10">{captured}/{roomItems.length}</text>
        {room.type==='Bedroom'&&<g fill="#cbd7cc" stroke="#a4b5a8"><rect x={room.w/2-45} y="54" width="90" height={Math.max(42,room.h-88)} rx="7"/><rect x={room.w/2-37} y="61" width="32" height="18" rx="4" fill="#eef2ed"/><rect x={room.w/2+5} y="61" width="32" height="18" rx="4" fill="#eef2ed"/></g>}
        {room.type==='Living'&&<rect x="28" y="66" width={room.w-56} height="52" rx="11" fill="#cbd7cc" stroke="#a4b5a8"/>}
        {room.type==='Kitchen'&&<rect x="28" y="65" width={room.w-56} height="48" rx="4" fill="#cbd7cc" stroke="#a4b5a8"/>}
        {room.type==='Bathroom'&&<g fill="#d2deda" stroke="#a4b5a8"><rect x="28" y="58" width="62" height="36" rx="8"/><circle cx={room.w-48} cy="76" r="21"/></g>}
        {room.type==='Outdoor'&&<g fill="#c6d8c3" stroke="#91ac92"><path d={`M28 92L${room.w/2} 48l${room.w/2-28} 44z`} fill="#d7e1d2"/><rect x={room.w/2-42} y="88" width="84" height="34" fill="#e9efe5"/><path d={`M${room.w-52} 112V76m-13 0c0-22 26-22 26 0z`} fill="#a9c5a7"/></g>}
        {editing&&<g transform={`translate(${room.w-24} ${room.h-22})`} fill="#6d8276"><circle cx="-6" cy="-4" r="1.5"/><circle cx="0" cy="-4" r="1.5"/><circle cx="-6" cy="2" r="1.5"/><circle cx="0" cy="2" r="1.5"/></g>}
        {roomItems.map((item,i)=>{const col=i%3,row=Math.floor(i/3),x=24+col*42,y=room.h-22-row*38,done=!!item.moveInImage,activePoint=item.id===active?.id;return <g key={item.id} transform={`translate(${x} ${y})`} role="button" tabIndex={0} aria-label={`${item.name}: ${done?'captured':'missing'}`} className={`map-marker ${activePoint?'active':''}`} onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();onSelect(item);}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')onSelect(item);}}>
          {activePoint&&<circle r="20" fill="#173e35" opacity=".14"/>}<circle r="13" fill={done?'#285c49':'#f1e7d5'} stroke={done?'#fff':'#aa8d60'} strokeWidth="2"/>{done?<path d="M-5 0l3 4 7-8" fill="none" stroke="#fff" strokeWidth="2.2"/>:<text y="4" textAnchor="middle" fill="#8a6e43" fontSize="10" fontWeight="700">{i+1}</text>}
        </g>;})}
      </g>;})}
    </svg><footer><span><i className="legend-dot done"/> {ui('Captured original')}</span><span><i className="legend-dot missing"/> {ui('Missing scene')}</span><span>{ui('Rooms keep their evidence IDs when moved')}</span></footer></section>
    {active&&<aside className="map-record-card"><span className="room-tag">{ui(active.room)}</span><h3>{ui(active.name)}</h3><p>{ui(active.instruction)}</p><div className="map-record-preview">{active.moveInImage?<img src={active.moveInImage} alt={`${active.name} preview`}/>:<MapPin size={28}/>}</div><dl><div><dt>{ui('Record ID')}</dt><dd>HE-{active.id.replace('ev-','').padStart(4,'0')}</dd></div><div><dt>{ui('Captured by')}</dt><dd>{active.capturedBy||ui('Not captured')}</dd></div><div><dt>{ui('Account')}</dt><dd>{active.capturedByEmail||'—'}</dd></div><div><dt>{ui('Source')}</dt><dd>{active.moveInSource||'—'}</dd></div><div><dt>{ui('Integrity')}</dt><dd>{active.moveInSha256?`${active.moveInSha256.slice(0,12)}…`:ui('Calculated at upload / export')}</dd></div></dl><button className="btn btn-primary full" onClick={()=>onSelect(active)}><Camera size={16}/> {ui('Open evidence record')}</button></aside>}
  </div>;
}

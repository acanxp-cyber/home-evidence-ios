import type { FloorRoom, FloorplanLayout } from '../types';
const size = (type:FloorRoom['type']) => type==='Living'?[280,200]:type==='Kitchen'?[240,180]:type==='Bedroom'?[200,160]:type==='Bathroom'?[180,140]:type==='Outdoor'?[220,150]:[180,140];
export function arrangeRooms(rooms:FloorRoom[]):FloorRoom[]{
  let x=40,y=40,rowHeight=0;
  return rooms.map(room=>{
    if(x+room.w>940){x=40;y+=rowHeight+20;rowHeight=0;}
    const placed={...room,x,y};x+=room.w+20;rowHeight=Math.max(rowHeight,room.h);return placed;
  });
}
export function createFloorplan(bedrooms=1,bathrooms=1,includeOutdoor=false):FloorplanLayout{
  const specs:Array<[FloorRoom['type'],string]>=[['Entry','Entry'],['Living','Living room'],['Kitchen','Kitchen']];
  for(let i=1;i<=Math.max(1,bedrooms);i++)specs.push(['Bedroom',`Bedroom ${i}`]);
  for(let i=1;i<=Math.max(1,bathrooms);i++)specs.push(['Bathroom',`Bathroom ${i}`]);
  specs.push(['Utility','Utility']);
  if(includeOutdoor)for(const label of ['Front yard & facade','Roof & exterior walls','Backyard & drainage','Driveway & garage','Deck, fence & gates','Outdoor systems'])specs.push(['Outdoor',label]);
  const rooms=specs.map(([type,label],i)=>{const [w,h]=size(type);return{id:`room-${type.toLowerCase()}-${i}`,type,label,x:0,y:0,w,h};});
  return{bedrooms:Math.max(1,bedrooms),bathrooms:Math.max(1,bathrooms),gridSize:20,sortMode:'walkthrough',rooms:arrangeRooms(rooms),updatedAt:new Date().toISOString()};
}

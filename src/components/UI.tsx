import type { ReactNode } from 'react';
import { X } from 'lucide-react';
export function Modal({ title, subtitle, children, onClose, wide=false }: { title:string; subtitle?:string; children:ReactNode; onClose:()=>void; wide?:boolean }) {
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><section className={`modal ${wide?'modal-wide':''}`} role="dialog" aria-modal="true" aria-label={title}><header className="modal-head"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={20}/></button></header>{children}</section></div>;
}
export function Empty({ icon, title, text, action }: { icon:ReactNode; title:string; text:string; action?:ReactNode }) { return <div className="empty"><div className="empty-icon">{icon}</div><h3>{title}</h3><p>{text}</p>{action}</div>; }

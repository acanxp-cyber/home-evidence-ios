import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import type { AppState, DocumentKind } from '../types';

export const money = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
export const prettyDate = (s?: string) => {
  if (!s) return 'Not set';
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(s);
  const date = dateOnly ? new Date(`${s}T12:00:00`) : new Date(s);
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
};
export const totalDeductions = (state: AppState) => state.deductions.reduce((sum, d) => sum + d.amount, 0);
export const responseLetter = (state: AppState) => {
  const lines = state.deductions.map(d => `• ${d.item}: ${money(d.amount)} — ${d.reason}`).join('\n');
  return `${prettyDate(new Date().toISOString())}\n\nTo: ${state.property.landlord || '[Landlord / property manager]'}\nRe: ${state.property.address || '[Rental address]'}\n\nDear ${state.property.landlord || 'Property Manager'},\n\nI am writing to request clarification and supporting documentation for the deductions listed in my move-out statement.\n\n${lines || '• No deductions have been entered yet.'}\n\nThe attached evidence index contains my dated move-in and move-out records, paired photographs and relevant notes. Please provide itemized invoices or receipts and identify the lease provisions relied upon for each charge. I am happy to review any additional documentation you provide.\n\nPlease send your response to me in writing. This letter is a good-faith request to resolve the matter directly.\n\nSincerely,\n${state.account.name}\n${state.account.email}`;
};
export const complaintText = (state: AppState) => `CONSUMER COMPLAINT — DRAFT FOR REVIEW\n\nProperty: ${state.property.address}\nLandlord / manager: ${state.property.landlord}\nDeposit: ${money(state.property.deposit)}\nDisputed charges: ${money(totalDeductions(state))}\nMove-out date: ${prettyDate(state.property.moveOut)}\n\nSUMMARY\nI received an itemized deduction statement after move-out. I am requesting review of the charges and attached supporting evidence. I attempted to resolve the matter directly on [date].\n\nATTACHMENTS\n1. Move-in and move-out evidence index\n2. Itemized deduction statement\n3. Copy of lease\n4. Communication timeline\n5. Direct response letter\n\nDRAFT ONLY: Confirm the correct regulator, eligibility, deadlines and required attachments before filing.`;
const dataToBlob = async (data: string) => (await fetch(data)).blob();
const fileExtension = (data: string) => {
  const mime = data.slice(5, data.indexOf(';')).toLowerCase();
  if (mime.includes('svg')) return 'svg';
  if (mime.includes('png')) return 'png';
  if (mime.includes('webp')) return 'webp';
  if (mime.includes('heic')) return 'heic';
  if (mime.includes('heif')) return 'heif';
  return 'jpg';
};
const sha256 = async (data: string) => {
  const bytes = await (await dataToBlob(data)).arrayBuffer();
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
};
const toPng = async (src: string): Promise<string> => new Promise((resolve, reject) => {
  const img = new Image(); img.onload = () => { const canvas = document.createElement('canvas'); canvas.width = 900; canvas.height = 600; canvas.getContext('2d')!.drawImage(img,0,0,900,600); resolve(canvas.toDataURL('image/jpeg',.82)); }; img.onerror = reject; img.src = src;
});
export async function buildEvidencePackage(state: AppState, kind: DocumentKind):Promise<{blob:Blob;filename:string}> {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const green = [23,62,53] as [number,number,number];
  doc.setFillColor(...green); doc.rect(0,0,595,92,'F');
  doc.setTextColor(255,255,255); doc.setFont('helvetica','bold'); doc.setFontSize(20); doc.text('HOME EVIDENCE',40,40);
  doc.setFont('helvetica','normal'); doc.setFontSize(10); doc.text('Deposit response package · Preview export',40,64);
  doc.setTextColor(30,42,38); doc.setFontSize(16); doc.setFont('helvetica','bold'); doc.text(state.property.name,40,128);
  doc.setFontSize(10); doc.setFont('helvetica','normal');
  const summary = [`Property: ${state.property.address}`,`Move-out: ${prettyDate(state.property.moveOut)}`,`Deposit: ${money(state.property.deposit)}`,`Disputed charges: ${money(totalDeductions(state))}`,`Evidence records: ${state.evidence.filter(e=>e.moveInImage).length}`,`Inventory items: ${state.assets.filter(a=>a.model||a.serial).length} / ${state.assets.length}`,`Utility meters logged: ${state.meters.length}`,`Contracts on file: ${state.contracts.filter(c=>c.data).length} / ${state.contracts.length}`,`Account: ${state.account.name} (${state.account.email})`,`Property workspace: ${state.activePropertyId}`];
  summary.forEach((line,i)=>doc.text(line,40,154+i*17));
  const text = kind === 'complaint' ? complaintText(state) : kind === 'index' ? state.evidence.filter(e=>e.moveInImage).map((e,i)=>`${i+1}. ${e.name}\nRoom: ${e.room}\nCaptured: ${prettyDate(e.capturedAt)}\nMove-out: ${prettyDate(e.moveOutAt)}\nNotes: ${e.damageNote || 'None entered'}`).join('\n\n') : responseLetter(state);
  const split = doc.splitTextToSize(text,515);
  let y = 300;
  doc.setFontSize(10);
  for (const line of split) { if (y > 790) { doc.addPage(); y = 50; } doc.text(line,40,y); y += 15; }
  const paired = state.evidence.filter(e=>e.moveInImage && e.moveOutImage).slice(0,4);
  for (const item of paired) {
    doc.addPage(); doc.setFont('helvetica','bold'); doc.setFontSize(14); doc.text(item.name,40,45); doc.setFont('helvetica','normal'); doc.setFontSize(9); doc.text(`Record ${item.id} · ${item.room}`,40,62);
    try { const before = await toPng(item.moveInImage!); const after = await toPng(item.moveOutImage!); doc.addImage(before,'JPEG',40,90,250,167); doc.addImage(after,'JPEG',305,90,250,167); } catch { doc.text('Image preview unavailable; original included in ZIP.',40,100); }
    doc.setFontSize(9); doc.text('MOVE-IN',40,275); doc.text('MOVE-OUT',305,275);
    const notes = doc.splitTextToSize(`Move-in note: ${item.damageNote || 'None entered'}\nComparison note: ${item.comparisonNote || 'No responsibility determination has been made.'}`,515); doc.text(notes,40,305);
  }
  doc.setFontSize(8); doc.setTextColor(100,108,104); doc.text('Organizational tool only. Not legal advice. SHA-256 verifies file integrity only, not capture time, place or authorship. Verify every fact, deadline and recipient before use.',40,820);
  const zip = new JSZip();
  zip.file(`${kind}-draft.pdf`, doc.output('blob'));
  zip.file('response-letter.txt', responseLetter(state));
  const manifestRecords = await Promise.all(state.evidence.map(async ({moveInImage,moveOutImage,...e}) => ({
    ...e,
    hasMoveIn: !!moveInImage,
    hasMoveOut: !!moveOutImage,
    moveInSha256: moveInImage ? await sha256(moveInImage) : undefined,
    moveOutSha256: moveOutImage ? await sha256(moveOutImage) : undefined
  })));
  zip.file('manifest.json', JSON.stringify({ generatedAt: new Date().toISOString(), algorithm: 'SHA-256', note: 'Hashes support file-integrity checks; they do not prove capture time, place or authorship.', disclaimer: 'Organizational tool only. Not legal, tax or insurance advice.', property: state.property, activePropertyId: state.activePropertyId, floorplan: state.floorplan, account: state.account, entitlement: state.entitlement, deductions: state.deductions, inventory: state.assets, meters: state.meters, contracts: state.contracts.map(({data,...c})=>({...c,attached:!!data,sha256:data?c.sha256:undefined})), supportingRecords: state.supportingRecords.map(({data,...r})=>({...r,attached:!!data})), records: manifestRecords }, null, 2));
  zip.file('inventory.json', JSON.stringify(state.assets, null, 2));
  zip.file('utilities-and-meters.json', JSON.stringify(state.meters, null, 2));
  const originals = zip.folder('original-evidence')!;
  for (const e of state.evidence) {
    if (e.moveInImage) originals.file(`${e.id}-move-in.${fileExtension(e.moveInImage)}`, await dataToBlob(e.moveInImage));
    if (e.moveOutImage) originals.file(`${e.id}-move-out.${fileExtension(e.moveOutImage)}`, await dataToBlob(e.moveOutImage));
  }
  const supporting = zip.folder('supporting-records')!;
  for (const record of state.supportingRecords.filter(r=>r.data)) {
    const safeName=(record.fileName||`${record.id}.bin`).replace(/[^a-zA-Z0-9._-]/g,'_');
    supporting.file(`${record.id}-${safeName}`,await dataToBlob(record.data!));
  }
  const contractFolder = zip.folder('contracts')!;
  for (const contract of state.contracts.filter(c=>c.data)) {
    const safeName=(contract.fileName||`${contract.id}.bin`).replace(/[^a-zA-Z0-9._-]/g,'_');
    contractFolder.file(`${contract.id}-v${contract.version}-${safeName}`,await dataToBlob(contract.data!));
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  return {blob,filename:`home-evidence-${kind}-package.zip`};
}
function downloadBlob(blob:Blob,filename:string){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}
export async function exportEvidencePackage(state:AppState,kind:DocumentKind){const pack=await buildEvidencePackage(state,kind);downloadBlob(pack.blob,pack.filename);}
export async function shareEvidencePackage(state:AppState,kind:DocumentKind):Promise<'shared'|'downloaded'>{
  const {blob,filename}=await buildEvidencePackage(state,kind);const file=new File([blob],filename,{type:'application/zip'});
  if(typeof navigator.share==='function'&&navigator.canShare?.({files:[file]})){try{await navigator.share({title:`Home Evidence · ${state.property.name}`,text:'Complete evidence package with original files, document drafts and manifest.',files:[file]});return 'shared';}catch(error){if((error as Error).name==='AbortError')throw error;}}
  downloadBlob(blob,filename);return 'downloaded';
}
export async function emailEvidencePackage(state:AppState,kind:DocumentKind){
  const {blob,filename}=await buildEvidencePackage(state,kind);const base64=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=reject;reader.readAsDataURL(blob);});
  const boundary=`home-evidence-${Date.now()}`,encoded=base64.replace(/.{1,76}/g,'$&\r\n');
  const eml=[`From: ${state.account.email}`,'To: ','Cc: ','Bcc: ',`Subject: Home Evidence - ${state.property.name}`,'MIME-Version: 1.0',`Content-Type: multipart/mixed; boundary="${boundary}"`,'','This is a draft message. Verify the recipient and all facts before sending.',`--${boundary}`,'Content-Type: text/plain; charset="UTF-8"','Content-Transfer-Encoding: 8bit','',`Attached is the complete Home Evidence package for ${state.property.name}.\nReview all documents before use. Organizational tool only; not legal advice.`,`--${boundary}`,'Content-Type: application/zip; name="'+filename+'"','Content-Transfer-Encoding: base64',`Content-Disposition: attachment; filename="${filename}"`,'',encoded,`--${boundary}--`,''].join('\r\n');
  downloadBlob(new Blob([eml],{type:'message/rfc822'}),`home-evidence-${kind}-with-attachment.eml`);
}

/** Portfolio-wide archive. Paid portfolio entitlement only. */
export async function buildPortfolioPackage(state: AppState): Promise<{ blob: Blob; filename: string }> {
  const zip = new JSZip();
  for (const entry of state.portfolio) {
    const folder = zip.folder(entry.property.name.replace(/[^a-zA-Z0-9 ._-]/g, '_'))!;
    const scoped: AppState = {
      ...state, activePropertyId: entry.id, property: entry.property, evidence: entry.evidence,
      deductions: entry.deductions, assets: entry.assets, supportingRecords: entry.supportingRecords,
      meters: entry.meters, contracts: entry.contracts, floorplan: entry.floorplan,
    };
    const pack = await buildEvidencePackage(scoped, 'index');
    const inner = await JSZip.loadAsync(await pack.blob.arrayBuffer());
    for (const [name, file] of Object.entries(inner.files)) {
      if (!file.dir) folder.file(name, await file.async('blob'));
    }
  }
  zip.file('portfolio-index.json', JSON.stringify({
    generatedAt: new Date().toISOString(),
    note: 'Portfolio archive. Each property folder is an independent evidence package. Not legal, tax or insurance advice.',
    properties: state.portfolio.map(p => ({
      id: p.id, name: p.property.name, address: p.property.address, status: p.property.status,
      evidenceCaptured: p.evidence.filter(e => e.moveInImage).length, evidenceTotal: p.evidence.length,
      inventoryItems: p.assets.length, meters: p.meters.length, contracts: p.contracts.length,
      openCharges: p.deductions.reduce((s, d) => s + d.amount, 0),
    })),
  }, null, 2));
  const blob = await zip.generateAsync({ type: 'blob' });
  return { blob, filename: 'home-evidence-portfolio-archive.zip' };
}
export async function exportPortfolioPackage(state: AppState) {
  const pack = await buildPortfolioPackage(state);
  downloadBlob(pack.blob, pack.filename);
}
export async function sharePortfolioPackage(state: AppState) {
  const { blob, filename } = await buildPortfolioPackage(state);
  const file = new File([blob], filename, { type: 'application/zip' });
  if (typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ title: 'Home Evidence · Portfolio archive', files: [file] });
      return 'shared' as const;
    } catch (error) {
      if ((error as Error).name === 'AbortError') throw error;
    }
  }
  downloadBlob(blob, filename);
  return 'downloaded' as const;
}

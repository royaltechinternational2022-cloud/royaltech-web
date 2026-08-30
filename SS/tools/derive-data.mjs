/* ============================================================
   SwiftSync — derive the service catalogue from the RT model
   The twenty services are the same offering; what changes is
   that SwiftSync is Norway-only. Transforming rather than
   retyping keeps the two catalogues from drifting apart and
   avoids transcription errors.
   Run once: node SS/tools/derive-data.mjs
   ============================================================ */
import { readFileSync, writeFileSync } from 'node:fs';

let src = readFileSync('assets/js/data.js', 'utf8');

/* keep only the icon map and the caps array */
const icStart = src.indexOf('  const ic = {');
const capsStart = src.indexOf('  /* ---------------- SERVICES (20) ---------------- */');
const capsEnd = src.indexOf('  /* ---------------- WORK ---------------- */');
if (icStart < 0 || capsStart < 0 || capsEnd < 0) throw new Error('markers not found');

const icons = src.slice(icStart, capsStart);
let caps = src.slice(capsStart, capsEnd);

/* --- strip every trace of the three-country model --- */
const swaps = [
  ["'Multilingual sites (English, Norwegian, Sinhala, Tamil)'", "'Multilingual sites in Norwegian and English'"],
  ["'Service desk in English, Norwegian, Sinhala and Tamil'", "'Service desk in Norwegian and English, in your time zone'"],
  ["'Vipps, Klarna, Stripe, PayHere integrated natively'", "'Vipps, Klarna and Stripe integrated natively'"],
  ["'GDPR, UK GDPR, NIS2 and DORA readiness'", "'GDPR, NIS2 and DORA readiness'"],
  ["'Processing in the region you require — EU/Norway or UK'", "'Processing in Norwegian and EU regions'"],
  ["'GDPR and UK GDPR programmes, DPIAs, records of processing'", "'GDPR programmes, DPIAs and records of processing'"],
  ["'Dedicated offshore and nearshore teams'", "'Dedicated in-house teams that work as part of yours'"],
  ["'Dedicated teams work your hours and your board'", "'Teams work your hours, on your board, in Norwegian'"],
  ["name:'Consulting & Dedicated Teams'", "name:'Consulting & Dedicated Teams'"],
  ["'For founders, boards and stretched engineering leaders. Either an experienced technologist in the room when the decisions are made, or a dedicated squad in our delivery centres that operates as an extension of your own team.'",
   "'For founders, boards and stretched engineering leaders. Either an experienced technologist in the room when the decisions get made, or a dedicated squad that operates as an extension of your own team — same standups, same board, Norwegian working hours.'"],
  ["'Regional hosting with zero-retention routing'", "'Norwegian and EU hosting with zero-retention routing'"],
  ["'Model gateways in the region you require, zero-retention routing, and on-premise options for regulated workloads.'",
   "'Model gateways in Norwegian or EU regions, zero-retention routing, and on-premise options for regulated workloads.'"],
  ["'Regional hosting, zero-retention routing, on-premise option'", "'Norwegian or EU hosting, zero-retention routing, on-premise option'"],
  ["running on your data, in a region you choose", "running on your data, hosted in Norway or the EU"]
];
for (const [from, to] of swaps) {
  if (caps.includes(from)) caps = caps.split(from).join(to);
}

/* the practice labels change with the brand voice */
caps = caps.replace(/tag:'Flagship practice'/g, "tag:'What we are known for'");
caps = caps.replace(/tag:'Most requested'/g, "tag:'Most requested'");

if (/Sri Lanka|Colombo|United Kingdom|London|UK GDPR|PayHere|Sinhala|Tamil/.test(caps)) {
  const hits = caps.match(/.{0,60}(Sri Lanka|Colombo|United Kingdom|London|UK GDPR|PayHere|Sinhala|Tamil).{0,60}/g);
  console.warn('Remaining non-Norwegian references:\n' + hits.map(h => '  ' + h.trim()).join('\n'));
}

writeFileSync('SS/tools/_caps.js', icons + caps);
console.log('extracted icons + 20 services ->', 'SS/tools/_caps.js');

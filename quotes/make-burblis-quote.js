// Written quote for Alexander Burblis (RAV funding), Leading SAFe 4–5 Jan 2027.
const fs = require('fs');
const path = require('path');
const { Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, AlignmentType,
  BorderStyle, ShadingType, LevelFormat, Footer } = require('docx');
const LOGO = process.argv[2];
const OUT = process.argv[3];
const ink = '0E3A44', mute = '5E7378', line = 'CDE6E6';
const P = (text, o = {}) => new Paragraph({ spacing: { after: o.after ?? 120 }, alignment: o.align, children: [].concat(text).map(t => typeof t === 'string' ? new TextRun({ text: t, ...o.run }) : t) });
const B = (t) => new TextRun({ text: t, bold: true });
const H = (t) => new Paragraph({ spacing: { before: 260, after: 100 }, keepNext: true, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: line, space: 4 } },
  children: [new TextRun({ text: t, bold: true, size: 24, color: ink })] });
const bullet = (t) => new Paragraph({ numbering: { reference: 'b', level: 0 }, spacing: { after: 60 }, children: [].concat(t).map(x => typeof x === 'string' ? new TextRun(x) : x) });
const cell = (kids, w, o = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, margins: { top: 90, bottom: 90, left: 120, right: 120 },
  shading: o.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fill } : undefined,
  borders: { top: { style: BorderStyle.SINGLE, size: 4, color: line }, bottom: { style: BorderStyle.SINGLE, size: 4, color: line }, left: { style: BorderStyle.SINGLE, size: 4, color: line }, right: { style: BorderStyle.SINGLE, size: 4, color: line } },
  children: [].concat(kids).map(k => typeof k === 'string' ? new Paragraph({ alignment: o.align, children: [new TextRun({ text: k, bold: o.bold, color: o.color })] }) : k) });
const W = [1700, 4300, 1660, 1700];
const items = new Table({ width: { size: 9360, type: WidthType.DXA }, columnWidths: W, rows: [
  new TableRow({ tableHeader: true, children: [cell('Quantity', W[0], { fill: 'F3FAFA', bold: true, color: mute }), cell('Description', W[1], { fill: 'F3FAFA', bold: true, color: mute }), cell('Unit price', W[2], { fill: 'F3FAFA', bold: true, color: mute, align: AlignmentType.RIGHT }), cell('Line total', W[3], { fill: 'F3FAFA', bold: true, color: mute, align: AlignmentType.RIGHT })] }),
  new TableRow({ children: [cell('1 participant', W[0]), cell([new Paragraph({ children: [B('Leading SAFe® (SAFe Agilist certification)')] }), new Paragraph({ children: [new TextRun({ text: 'Live-virtual class, 4–5 January 2027, in English. Includes the SAFe Agilist exam.', color: mute, size: 20 })] })], W[1]), cell('USD 999.00', W[2], { align: AlignmentType.RIGHT }), cell('USD 999.00', W[3], { align: AlignmentType.RIGHT })] }),
  new TableRow({ children: [cell('', W[0]), cell('Tax and other fees', W[1], { color: mute }), cell('', W[2]), cell('USD 0.00', W[3], { align: AlignmentType.RIGHT })] }),
  new TableRow({ children: [cell('', W[0]), cell('Total', W[1], { bold: true }), cell('', W[2]), cell('USD 999.00', W[3], { bold: true, align: AlignmentType.RIGHT })] }),
] });
const doc = new Document({
  creator: 'Agile Agilist', title: 'Quote Q-2026-1214-01 Alexander Burblis',
  styles: { default: { document: { run: { font: 'Arial', size: 22, color: '1D2B30' } } } },
  numbering: { config: [{ reference: 'b', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1080, bottom: 1080, left: 1270, right: 1270 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Agile Agilist · Sheridan, WY 82801, United States · www.agile-agilist.com · info@agile-agilist.com · +1 647 999 7433', size: 16, color: mute })] })] }) },
    children: [
      new Paragraph({ children: [new ImageRun({ type: 'png', data: fs.readFileSync(LOGO), transformation: { width: 150, height: 61 } })] }),
      new Paragraph({ spacing: { before: 200, after: 60 }, children: [new TextRun({ text: 'WRITTEN QUOTE', bold: true, size: 36, color: ink })] }),
      P([new TextRun({ text: 'Quote no. Q-2026-1214-01 · Issued 14 December 2026 · Valid until 4 January 2027', color: mute })], { after: 240 }),
      P([B('Prepared for: '), 'Alexander Burblis, Parkstrasse 14, 9430 St. Margrethen SG, Switzerland'], { after: 60 }),
      P([B('Purpose: '), 'Course approval by the Swiss public employment service (RAV)'], { after: 200 }),
      items,
      H('1. Dates, times and time zone'),
      P('Monday 4 and Tuesday 5 January 2027, 15:00 to 23:00 CET (Central European Time) on both days.'),
      H('2. Delivery and language'),
      P('Live-virtual, instructor-led, delivered in English.'),
      H('3. Price'),
      P('USD 999.00 in total, including the official SAFe Agilist exam. No tax or other fees are added.'),
      H('4. Trainer'),
      P('The class is delivered by an authorised SAFe instructor certified SPC or higher. Our founder and lead trainer, Mark Saymen, is a SAFe Practice Consultant Trainer (SPCT). We will confirm the trainer’s name for this class in writing before it starts.'),
      H('5. What is included'),
      bullet('The two-day live class'),
      bullet('Digital course workbook'),
      bullet('One year of SAFe Studio access (Scaled Agile’s learning platform, with practice tests)'),
      bullet('The SAFe Agilist exam: two attempts included, the first attempt and one retake, when both are taken within 60 days of the class'),
      bullet('Our study guide and practice mock exams'),
      bullet('A one-to-one career-coaching session after the class'),
      H('6. Invoice and payment'),
      P('The invoice can be issued in your name and address as above, or to the RAV office if they prefer. Payment can be made online by card through a secure invoice link, so it can be paid directly by a Swiss public body. If RAV requires another payment method, tell us what they need and we will confirm whether we can accept it.'),
      H('7. Cancellation and rescheduling'),
      bullet('Full refund if you cancel at least 7 days before the first day of class.'),
      bullet('Rescheduling is free, with no deadline and no limit: if your approval arrives after the registration deadline, we move you to a later date of the same course at no charge.'),
      bullet('If we cancel or move a class, you choose a full refund or a free transfer.'),
      P(['Full policy: ', new TextRun({ text: 'https://agile-agilist.com/refund/', color: '127E88' })], { after: 300 }),
      P('John Scott', { after: 0, run: { bold: true } }),
      P('Agile Agilist', { after: 0 }),
      P('info@agile-agilist.com', { after: 0 }),
    ],
  }],
});
Packer.toBuffer(doc).then(b => fs.writeFileSync(OUT, b));

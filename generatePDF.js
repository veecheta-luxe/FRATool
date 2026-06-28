import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const NAVY = [13, 27, 62];
const GOLD = [200, 149, 42];
const WHITE = [255, 255, 255];
const BG = [244, 246, 251];
const TEXT = [26, 26, 46];
const TEXT_MID = [71, 85, 105];
const BORDER = [226, 232, 240];
const HIGH = [220, 38, 38];
const MED = [217, 119, 6];
const LOW_C = [22, 163, 74];

function riskColor(rating) {
  if (rating === 'HIGH') return HIGH;
  if (rating === 'MEDIUM') return MED;
  return LOW_C;
}

export function generatePDF(report, intakeData) {
  const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
  const PW = 210;
  const PH = 297;
  const M = 15;
  const CW = PW - M * 2;

  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
  const ref = `TNSS/FRA/${new Date().getFullYear()}/${intakeData.businessName.substring(0, 3).toUpperCase()}${String(Math.floor(Math.random() * 900) + 100)}`;
  let y = 0;

  function subHeader() {
    doc.setFillColor(...NAVY);
    doc.rect(0, 0, PW, 14, 'F');
    doc.setTextColor(...WHITE);
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.text('TNSS | FRAUD RISK SNAPSHOT REPORT', M, 9);
    doc.setTextColor(...GOLD);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.text(`${intakeData.businessName.toUpperCase()} | CONFIDENTIAL`, PW - M, 9, { align: 'right' });
    y = 22;
  }

  function chk(need = 18) {
    if (y + need > PH - 16) {
      doc.addPage();
      subHeader();
    }
  }

  function sectionLabel(num, title) {
    chk(22);
    y += 4;
    doc.setFillColor(...NAVY);
    doc.roundedRect(M, y, 7, 7, 1, 1, 'F');
    doc.setTextColor(...GOLD);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text(num, M + 3.5, y + 5, { align: 'center' });
    doc.setTextColor(...NAVY);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(title, M + 11, y + 5.5);
    y += 11;
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(0.4);
    doc.line(M, y, M + CW, y);
    y += 6;
  }

  function bodyText(text, maxW, lineH = 5) {
    const lines = doc.splitTextToSize(text, maxW);
    chk(lines.length * lineH + 4);
    doc.setTextColor(...TEXT);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(lines, M, y);
    y += lines.length * lineH + 4;
  }

  function label(text) {
    doc.setTextColor(...TEXT_MID);
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.text(text.toUpperCase(), M, y);
    y += 5;
  }

  // ===== PAGE 1: COVER =====
  // Navy banner
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, PW, 58, 'F');

  doc.setTextColor(...WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('FRAUD RISK SNAPSHOT REPORT', PW / 2, 22, { align: 'center' });

  doc.setTextColor(...GOLD);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('TOP NOTCH SYSTEMS AND SERVICES (TNSS)', PW / 2, 32, { align: 'center' });

  doc.setTextColor(200, 200, 200);
  doc.setFontSize(8);
  doc.text('Forensic  |  Compliance  |  Investigative Services', PW / 2, 40, { align: 'center' });

  // Gold rule
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.6);
  doc.line(M, 48, PW - M, 48);

  // Overall risk badge in banner
  const rc = riskColor(report.overallRiskRating);
  doc.setFillColor(rc[0], rc[1], rc[2]);
  doc.roundedRect(PW - M - 36, 52, 36, 16, 3, 3, 'F');
  doc.setTextColor(...WHITE);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.text('OVERALL RISK', PW - M - 18, 58, { align: 'center' });
  doc.setFontSize(10);
  doc.text(report.overallRiskRating, PW - M - 18, 65, { align: 'center' });

  y = 72;

  // Meta table
  const metas = [
    ['Report Reference', ref],
    ['Client', intakeData.businessName],
    ['Industry', intakeData.industry],
    ['Staff Count', intakeData.staffCount || 'Not specified'],
    ['Date', today],
    ['Prepared by', 'Chetachukwu Victor Nwigbo, CFE']
  ];

  metas.forEach(([k, v], i) => {
    const rowH = 8;
    const bg = i % 2 === 0 ? [255, 255, 255] : BG;
    doc.setFillColor(...bg);
    doc.rect(M, y, CW, rowH, 'F');
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.2);
    doc.rect(M, y, CW, rowH, 'S');
    doc.setTextColor(...TEXT_MID);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text(k + ':', M + 3, y + 5.5);
    doc.setTextColor(k === 'Prepared by' ? GOLD[0] : TEXT[0], k === 'Prepared by' ? GOLD[1] : TEXT[1], k === 'Prepared by' ? GOLD[2] : TEXT[2]);
    doc.setFont('helvetica', k === 'Prepared by' ? 'bold' : 'normal');
    doc.text(v, M + 52, y + 5.5);
    y += rowH;
  });
  y += 8;

  // Disclaimer box
  const dtext = 'DISCLAIMER: This report is based exclusively on information provided by the client through the TNSS intake process. It reflects the professional judgment of the certifying fraud examiner and does not constitute a forensic investigation, legal opinion, or guarantee of fraud absence. Findings represent assessed risk exposure, not confirmed fraud.';
  const dlines = doc.splitTextToSize(dtext, CW - 8);
  const dh = dlines.length * 4.5 + 8;
  doc.setFillColor(248, 249, 250);
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.3);
  doc.rect(M, y, CW, dh, 'FD');
  doc.setFillColor(TEXT_MID[0], TEXT_MID[1], TEXT_MID[2]);
  doc.rect(M, y, 3, dh, 'F');
  doc.setTextColor(...TEXT_MID);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'italic');
  doc.text(dlines, M + 6, y + 5.5);
  y += dh + 8;

  // ===== SECTION 1: EXECUTIVE SUMMARY =====
  sectionLabel('1', 'Executive Summary');
  bodyText(report.executiveSummary, CW);

  // ===== SECTION 2: RISK AREAS =====
  sectionLabel('2', 'Fraud Risk Areas');

  report.riskAreas.forEach((area, i) => {
    const rc2 = riskColor(area.rating);
    chk(40);

    // Area header bar
    doc.setFillColor(240, 242, 248);
    doc.roundedRect(M, y, CW, 9, 1, 1, 'F');
    doc.setFillColor(...rc2);
    doc.roundedRect(PW - M - 22, y + 1, 22, 7, 1, 1, 'F');
    doc.setTextColor(...WHITE);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.text(area.rating, PW - M - 11, y + 5.5, { align: 'center' });
    doc.setTextColor(...NAVY);
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.text(`${i + 1}. ${area.name}`, M + 4, y + 6);
    y += 12;

    // Exposure
    label('Exposure');
    bodyText(area.exposure, CW);

    // Red flags
    label('Red Flags Identified');
    area.redFlags.forEach(flag => {
      const fl = doc.splitTextToSize(`  ${flag}`, CW - 8);
      chk(fl.length * 4.5 + 2);
      doc.setFillColor(...HIGH);
      doc.circle(M + 2.5, y + 1.5, 1.2, 'F');
      doc.setTextColor(...TEXT);
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'normal');
      doc.text(fl, M + 6, y + 2.5);
      y += fl.length * 4.5 + 1;
    });
    y += 2;

    // Recommended control
    label('Recommended Control');
    bodyText(area.recommendedControl, CW);

    // Plain summary box
    const pslines = doc.splitTextToSize(area.plainLanguageSummary, CW - 10);
    const psh = pslines.length * 4.5 + 8;
    chk(psh + 4);
    doc.setFillColor(240, 253, 244);
    doc.setDrawColor(187, 247, 208);
    doc.setLineWidth(0.3);
    doc.rect(M, y, CW, psh, 'FD');
    doc.setTextColor(22, 101, 52);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'italic');
    doc.text(pslines, M + 5, y + 5.5);
    y += psh + 10;

    if (i < report.riskAreas.length - 1) {
      doc.setDrawColor(...BORDER);
      doc.setLineWidth(0.2);
      doc.line(M, y, M + CW, y);
      y += 6;
    }
  });

  // ===== SECTION 3: CONTROL ENVIRONMENT =====
  sectionLabel('3', 'Control Environment Summary');
  bodyText(report.controlEnvironmentSummary, CW);

  // ===== SECTION 4: RECOMMENDATIONS =====
  sectionLabel('4', 'Priority Recommendations');
  chk(10);

  autoTable(doc, {
    startY: y,
    margin: { left: M, right: M },
    head: [['#', 'Recommendation', 'Priority', 'Implementation Note']],
    body: report.priorityRecommendations.map(r => [r.rank, r.recommendation, r.priority, r.implementationNote]),
    headStyles: {
      fillColor: NAVY,
      textColor: WHITE,
      fontSize: 8,
      fontStyle: 'bold',
      cellPadding: 5
    },
    bodyStyles: { fontSize: 8, textColor: TEXT, cellPadding: 5, lineColor: BORDER, lineWidth: 0.2 },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center', fontStyle: 'bold' },
      1: { cellWidth: 65 },
      2: { cellWidth: 26 },
      3: { cellWidth: 59 }
    },
    alternateRowStyles: { fillColor: BG },
    didParseCell(d) {
      if (d.section === 'body' && d.column.index === 2) {
        const p = d.cell.raw;
        d.cell.styles.fontStyle = 'bold';
        if (p === 'Immediate') d.cell.styles.textColor = HIGH;
        else if (p === 'Short-term') d.cell.styles.textColor = MED;
        else d.cell.styles.textColor = [37, 99, 235];
      }
    }
  });

  y = doc.lastAutoTable.finalY + 12;

  // ===== SECTION 5: CERTIFICATION =====
  sectionLabel('5', 'Professional Certification');

  const cert = 'I certify that this Fraud Risk Snapshot Report has been prepared in accordance with the professional standards of the Association of Certified Fraud Examiners (ACFE) and reflects my independent professional judgment based on information provided by the client.';
  bodyText(cert, CW);

  chk(42);
  doc.setFillColor(254, 251, 245);
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.6);
  doc.roundedRect(M, y, CW, 40, 3, 3, 'FD');

  doc.setTextColor(...NAVY);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Chetachukwu Victor Nwigbo', M + 10, y + 11);

  doc.setTextColor(...GOLD);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Certified Fraud Examiner (CFE) | FMVA | IICFIP', M + 10, y + 19);

  doc.setTextColor(...TEXT_MID);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text('Top Notch Systems and Services (TNSS), Lagos, Nigeria', M + 10, y + 26);
  doc.text(`Date: ${today}`, M + 10, y + 33);
  doc.text(`Reference: ${ref}`, CW / 2, y + 33);

  // ===== SAVE =====
  const fname = `TNSS_FraudRisk_${intakeData.businessName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fname);
}

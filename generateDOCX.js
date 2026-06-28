import {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, BorderStyle, WidthType, ShadingType, LevelFormat, PageBreak
} from 'docx';

// A4 content width with 1-inch margins: 11906 - 2880 = 9026 DXA
const CW = 9026;

const C = {
  navy: '0D1B3E',
  gold: 'C8952A',
  white: 'FFFFFF',
  text: '1A1A2E',
  mid: '475569',
  bg: 'F4F6FB',
  bgLight: 'F8FAFC',
  border: 'E2E8F0',
  high: 'DC2626',
  highBg: 'FEF2F2',
  med: 'D97706',
  medBg: 'FFFBEB',
  low: '16A34A',
  lowBg: 'F0FDF4'
};

function ratingColor(r) {
  if (r === 'HIGH') return C.high;
  if (r === 'MEDIUM') return C.med;
  return C.low;
}

function borders(color = C.border) {
  const b = { style: BorderStyle.SINGLE, size: 1, color };
  return { top: b, bottom: b, left: b, right: b };
}

function noBorders() {
  const b = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  return { top: b, bottom: b, left: b, right: b };
}

function p(text, opts = {}) {
  const {
    bold = false, italic = false, size = 22,
    color = C.text, align = AlignmentType.LEFT,
    before = 0, after = 100, font = 'Arial',
    bullet = null
  } = opts;

  const props = {
    alignment: align,
    spacing: { before, after }
  };

  if (bullet) props.numbering = { reference: bullet, level: 0 };

  return new Paragraph({
    ...props,
    children: [new TextRun({ text, bold, italic, size, color, font })]
  });
}

function rule(color = C.gold) {
  return new Paragraph({
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color, space: 1 } },
    spacing: { before: 80, after: 80 },
    children: []
  });
}

function pageBreak() {
  return new Paragraph({ children: [new PageBreak()] });
}

function metaRow(label, value, boldVal = false, valColor = C.text) {
  return new TableRow({
    children: [
      new TableCell({
        borders: borders(),
        width: { size: 2257, type: WidthType.DXA },
        shading: { fill: C.bgLight, type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 160, right: 120 },
        children: [p(label, { bold: true, size: 20 })]
      }),
      new TableCell({
        borders: borders(),
        width: { size: 6769, type: WidthType.DXA },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [p(value || 'Not specified', { size: 20, bold: boldVal, color: valColor })]
      })
    ]
  });
}

export async function generateDOCX(report, intakeData) {
  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
  const ref = `TNSS/FRA/${new Date().getFullYear()}/${intakeData.businessName.substring(0, 3).toUpperCase()}${String(Math.floor(Math.random() * 900) + 100)}`;

  // Build risk area content
  const riskContent = [];
  report.riskAreas.forEach((area, idx) => {
    const rc = ratingColor(area.rating);

    riskContent.push(
      p(`${idx + 1}. ${area.name}`, {
        bold: true, size: 26, color: C.navy,
        before: idx === 0 ? 0 : 240, after: 60
      }),
      p(`Risk Rating: ${area.rating}`, {
        bold: true, size: 22, color: rc, after: 140
      }),
      p('Exposure', { bold: true, size: 20, color: C.mid, after: 40 }),
      p(area.exposure, { size: 22, after: 140 }),
      p('Red Flags Identified', { bold: true, size: 20, color: C.mid, after: 60 }),
      ...area.redFlags.map(f =>
        p(f, { size: 22, after: 60, bullet: 'redflags' })
      ),
      p('Recommended Control', { bold: true, size: 20, color: C.mid, before: 120, after: 40 }),
      p(area.recommendedControl, { size: 22, after: 140 }),
      p('Plain-Language Summary', { bold: true, size: 20, color: C.mid, after: 40 }),
      // Summary in a single-cell table for the green background
      new Table({
        width: { size: CW, type: WidthType.DXA },
        columnWidths: [CW],
        rows: [new TableRow({
          children: [new TableCell({
            borders: borders('BBF7D0'),
            width: { size: CW, type: WidthType.DXA },
            shading: { fill: C.lowBg, type: ShadingType.CLEAR },
            margins: { top: 100, bottom: 100, left: 180, right: 180 },
            children: [p(area.plainLanguageSummary, {
              italic: true, size: 21, color: '166534', after: 0
            })]
          })]
        })]
      }),
      idx < report.riskAreas.length - 1
        ? rule(C.border)
        : p('', { after: 60 })
    );
  });

  // Recommendations table
  // Column widths sum: 451 + 4062 + 1352 + 3161 = 9026
  const recsHeaderRow = new TableRow({
    children: [
      makeRecCell('#', 451, true),
      makeRecCell('Recommendation', 4062, true),
      makeRecCell('Priority', 1352, true),
      makeRecCell('Implementation Note', 3161, true)
    ]
  });

  const recsRows = report.priorityRecommendations.map((rec, i) => {
    const pColor = rec.priority === 'Immediate' ? C.high
      : rec.priority === 'Short-term' ? C.med : '2563EB';
    const bg = i % 2 === 0 ? 'FFFFFF' : C.bgLight;
    return new TableRow({
      children: [
        new TableCell({
          borders: borders(),
          width: { size: 451, type: WidthType.DXA },
          shading: { fill: bg, type: ShadingType.CLEAR },
          margins: { top: 80, bottom: 80, left: 80, right: 80 },
          children: [p(String(rec.rank), { bold: true, size: 20, align: AlignmentType.CENTER, after: 0 })]
        }),
        new TableCell({
          borders: borders(),
          width: { size: 4062, type: WidthType.DXA },
          shading: { fill: bg, type: ShadingType.CLEAR },
          margins: { top: 80, bottom: 80, left: 120, right: 80 },
          children: [p(rec.recommendation, { size: 20, after: 0 })]
        }),
        new TableCell({
          borders: borders(),
          width: { size: 1352, type: WidthType.DXA },
          shading: { fill: bg, type: ShadingType.CLEAR },
          margins: { top: 80, bottom: 80, left: 100, right: 80 },
          children: [p(rec.priority, { bold: true, size: 20, color: pColor, after: 0 })]
        }),
        new TableCell({
          borders: borders(),
          width: { size: 3161, type: WidthType.DXA },
          shading: { fill: bg, type: ShadingType.CLEAR },
          margins: { top: 80, bottom: 80, left: 120, right: 80 },
          children: [p(rec.implementationNote, { size: 20, color: C.mid, after: 0 })]
        })
      ]
    });
  });

  const doc = new Document({
    numbering: {
      config: [{
        reference: 'redflags',
        levels: [{
          level: 0,
          format: LevelFormat.BULLET,
          text: '\u2022',
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]
      }]
    },
    styles: {
      default: {
        document: { run: { font: 'Arial', size: 22, color: C.text } }
      },
      paragraphStyles: [
        {
          id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal',
          quickFormat: true,
          run: { size: 36, bold: true, font: 'Arial', color: C.navy },
          paragraph: { spacing: { before: 240, after: 180 }, outlineLevel: 0 }
        },
        {
          id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal',
          quickFormat: true,
          run: { size: 28, bold: true, font: 'Arial', color: C.navy },
          paragraph: { spacing: { before: 180, after: 120 }, outlineLevel: 1 }
        }
      ]
    },
    sections: [{
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
        }
      },
      children: [
        // === COVER PAGE ===
        p('FRAUD RISK SNAPSHOT REPORT', {
          bold: true, size: 48, color: C.navy,
          align: AlignmentType.CENTER, before: 480, after: 100
        }),
        p('TOP NOTCH SYSTEMS AND SERVICES (TNSS)', {
          bold: true, size: 22, color: C.gold,
          align: AlignmentType.CENTER, after: 60
        }),
        p('Forensic  |  Compliance  |  Investigative Services', {
          size: 18, color: C.mid,
          align: AlignmentType.CENTER, after: 480
        }),
        rule(C.gold),

        // Metadata table: 2257 + 6769 = 9026
        new Table({
          width: { size: CW, type: WidthType.DXA },
          columnWidths: [2257, 6769],
          rows: [
            metaRow('Report Reference', ref),
            metaRow('Client', intakeData.businessName),
            metaRow('Industry', intakeData.industry),
            metaRow('Staff Count', intakeData.staffCount || 'Not specified'),
            metaRow('Date', today),
            metaRow('Overall Risk Rating', report.overallRiskRating, true, ratingColor(report.overallRiskRating)),
            metaRow('Prepared by', 'Chetachukwu Victor Nwigbo, CFE', true, C.gold)
          ]
        }),

        p('', { after: 240 }),
        rule(C.gold),

        p('Certified Fraud Examiner (CFE)  |  FMVA  |  IICFIP', {
          size: 20, color: C.mid, align: AlignmentType.CENTER, after: 480
        }),

        pageBreak(),

        // === DISCLAIMER ===
        new Table({
          width: { size: CW, type: WidthType.DXA },
          columnWidths: [CW],
          rows: [new TableRow({
            children: [new TableCell({
              borders: borders(C.mid),
              width: { size: CW, type: WidthType.DXA },
              shading: { fill: C.bgLight, type: ShadingType.CLEAR },
              margins: { top: 160, bottom: 160, left: 200, right: 200 },
              children: [
                p('DISCLAIMER', { bold: true, size: 20, color: C.mid, after: 60 }),
                p('This report is based exclusively on information provided by the client through the TNSS intake process. It reflects the professional judgment of the certifying fraud examiner and does not constitute a forensic investigation, legal opinion, or guarantee of fraud absence. Findings represent assessed risk exposure, not confirmed fraud. All information is treated as strictly confidential.', {
                  size: 20, color: C.mid, italic: true, after: 0
                })
              ]
            })]
          })]
        }),

        p('', { after: 120 }),

        // === SECTION 1: EXECUTIVE SUMMARY ===
        p('1. Executive Summary', {
          bold: true, size: 30, color: C.navy, before: 240, after: 60
        }),
        rule(),
        p(report.executiveSummary, { size: 22, after: 240 }),

        // === SECTION 2: RISK AREAS ===
        p('2. Fraud Risk Areas', {
          bold: true, size: 30, color: C.navy, before: 240, after: 60
        }),
        rule(),
        ...riskContent,

        // === SECTION 3: CONTROL ENVIRONMENT ===
        p('3. Control Environment Summary', {
          bold: true, size: 30, color: C.navy, before: 240, after: 60
        }),
        rule(),
        p(report.controlEnvironmentSummary, { size: 22, after: 240 }),

        // === SECTION 4: PRIORITY RECOMMENDATIONS ===
        p('4. Priority Recommendations', {
          bold: true, size: 30, color: C.navy, before: 240, after: 120
        }),
        rule(),
        new Table({
          width: { size: CW, type: WidthType.DXA },
          columnWidths: [451, 4062, 1352, 3161],
          rows: [recsHeaderRow, ...recsRows]
        }),

        pageBreak(),

        // === SECTION 5: CERTIFICATION ===
        p('5. Professional Certification', {
          bold: true, size: 30, color: C.navy, before: 0, after: 60
        }),
        rule(),
        p('I certify that this Fraud Risk Snapshot Report has been prepared in accordance with the professional standards of the Association of Certified Fraud Examiners (ACFE) and reflects my independent professional judgment based on information provided by the client.', {
          size: 22, after: 240
        }),

        // Certification box
        new Table({
          width: { size: CW, type: WidthType.DXA },
          columnWidths: [CW],
          rows: [new TableRow({
            children: [new TableCell({
              borders: borders(C.gold),
              width: { size: CW, type: WidthType.DXA },
              shading: { fill: 'FEFBF5', type: ShadingType.CLEAR },
              margins: { top: 240, bottom: 240, left: 280, right: 280 },
              children: [
                p('Chetachukwu Victor Nwigbo', {
                  bold: true, size: 30, color: C.navy, after: 60
                }),
                p('Certified Fraud Examiner (CFE) | FMVA | IICFIP', {
                  bold: true, size: 22, color: C.gold, after: 60
                }),
                p('Top Notch Systems and Services (TNSS), Lagos, Nigeria', {
                  size: 22, color: C.mid, after: 60
                }),
                p(`Date: ${today}`, { size: 22, after: 40 }),
                p(`Reference: ${ref}`, { size: 22, after: 0 })
              ]
            })]
          })]
        })
      ]
    }]
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `TNSS_FraudRisk_${intakeData.businessName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function makeRecCell(text, width, isHeader = false) {
  return new TableCell({
    borders: borders(),
    width: { size: width, type: WidthType.DXA },
    shading: { fill: isHeader ? C.navy : 'FFFFFF', type: ShadingType.CLEAR },
    margins: { top: 100, bottom: 100, left: 120, right: 80 },
    children: [p(text, {
      bold: true, size: 20,
      color: isHeader ? C.white : C.text,
      after: 0
    })]
  });
}

import { generatePDF } from './generatePDF.js';
import { generateDOCX } from './generateDOCX.js';
import styles from './Report.module.css';

const RATING_MAP = {
  HIGH: { label: 'HIGH', cls: 'ratingHigh' },
  MEDIUM: { label: 'MEDIUM', cls: 'ratingMedium' },
  LOW: { label: 'LOW', cls: 'ratingLow' }
};

const PRIORITY_MAP = {
  Immediate: 'priorityImmediate',
  'Short-term': 'priorityShort',
  'Medium-term': 'priorityMedium'
};

export default function ReportDisplay({ report, intakeData, onReset }) {
  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
  const ref = `TNSS/FRA/${new Date().getFullYear()}/${intakeData.businessName.substring(0, 3).toUpperCase()}${String(Math.floor(Math.random() * 900) + 100)}`;
  const rating = RATING_MAP[report.overallRiskRating] || RATING_MAP.HIGH;

  const handlePDF = () => generatePDF(report, intakeData);
  const handleDOCX = () => generateDOCX(report, intakeData);

  return (
    <div className={styles.shell}>
      {/* TOOLBAR */}
      <div className={styles.toolbar}>
        <div className={styles.toolbarInner}>
          <div className={styles.toolbarLeft}>
            <span className={styles.logoMark}>TNSS</span>
            <span className={styles.toolbarTitle}>Fraud Risk Report Generated</span>
          </div>
          <div className={styles.toolbarRight}>
            <button className={styles.btnOutline} onClick={onReset}>New Assessment</button>
            <button className={styles.btnDocx} onClick={handleDOCX}>Download Word</button>
            <button className={styles.btnPdf} onClick={handlePDF}>Download PDF</button>
          </div>
        </div>
      </div>

      {/* REPORT BODY */}
      <div className={styles.reportWrap} id="report-body">

        {/* COVER BLOCK */}
        <div className={styles.cover}>
          <div className={styles.coverHeader}>
            <div>
              <h1 className={styles.coverTitle}>FRAUD RISK SNAPSHOT REPORT</h1>
              <p className={styles.coverSub}>TOP NOTCH SYSTEMS AND SERVICES (TNSS)</p>
              <p className={styles.coverTagline}>Forensic &middot; Compliance &middot; Investigative Services</p>
            </div>
            <div className={`${styles.overallBadge} ${styles[rating.cls]}`}>
              <span className={styles.overallLabel}>OVERALL RISK</span>
              <span className={styles.overallRating}>{rating.label}</span>
            </div>
          </div>
          <div className={styles.goldDivider}></div>
          <div className={styles.metaGrid}>
            <MetaRow label="Report Reference" value={ref} />
            <MetaRow label="Client" value={intakeData.businessName} />
            <MetaRow label="Industry" value={intakeData.industry} />
            <MetaRow label="Staff Count" value={intakeData.staffCount || 'Not specified'} />
            <MetaRow label="Date" value={today} />
            <MetaRow label="Prepared by" value="Chetachukwu Victor Nwigbo, CFE" highlight />
          </div>
        </div>

        {/* DISCLAIMER */}
        <div className={styles.disclaimer}>
          <strong>DISCLAIMER: </strong>This report is based exclusively on information provided by the client through the TNSS intake process. It reflects the professional judgment of the certifying fraud examiner and does not constitute a forensic investigation, legal opinion, or guarantee of fraud absence. Findings represent assessed risk exposure, not confirmed fraud.
        </div>

        {/* SECTION 1: EXECUTIVE SUMMARY */}
        <Section number="1" title="Executive Summary">
          <p className={styles.bodyText}>{report.executiveSummary}</p>
        </Section>

        {/* SECTION 2: RISK AREAS */}
        <Section number="2" title="Fraud Risk Areas">
          {report.riskAreas.map((area, i) => {
            const ar = RATING_MAP[area.rating] || RATING_MAP.HIGH;
            return (
              <div key={i} className={styles.riskCard}>
                <div className={styles.riskCardHead}>
                  <div className={styles.riskCardNum}>{i + 1}</div>
                  <h3 className={styles.riskCardTitle}>{area.name}</h3>
                  <span className={`${styles.ratingBadge} ${styles[ar.cls]}`}>{ar.label}</span>
                </div>

                <div className={styles.riskGrid}>
                  <div className={styles.riskBlock}>
                    <p className={styles.riskBlockLabel}>Exposure</p>
                    <p className={styles.bodyText}>{area.exposure}</p>
                  </div>
                  <div className={styles.riskBlock}>
                    <p className={styles.riskBlockLabel}>Recommended Control</p>
                    <p className={styles.bodyText}>{area.recommendedControl}</p>
                  </div>
                </div>

                <div className={styles.riskBlock}>
                  <p className={styles.riskBlockLabel}>Red Flags Identified</p>
                  <ul className={styles.flagList}>
                    {area.redFlags.map((f, j) => (
                      <li key={j} className={styles.flagItem}>{f}</li>
                    ))}
                  </ul>
                </div>

                <div className={styles.plainSummary}>
                  <span className={styles.plainIcon}>&#9675;</span>
                  <p>{area.plainLanguageSummary}</p>
                </div>
              </div>
            );
          })}
        </Section>

        {/* SECTION 3: CONTROL ENVIRONMENT */}
        <Section number="3" title="Control Environment Summary">
          <p className={styles.bodyText}>{report.controlEnvironmentSummary}</p>
        </Section>

        {/* SECTION 4: PRIORITY RECOMMENDATIONS */}
        <Section number="4" title="Priority Recommendations">
          <div className={styles.tableWrap}>
            <table className={styles.recsTable}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Recommendation</th>
                  <th>Priority</th>
                  <th>Implementation Note</th>
                </tr>
              </thead>
              <tbody>
                {report.priorityRecommendations.map((r, i) => (
                  <tr key={i}>
                    <td className={styles.tdNum}>{r.rank}</td>
                    <td>{r.recommendation}</td>
                    <td>
                      <span className={`${styles.priorityBadge} ${styles[PRIORITY_MAP[r.priority] || 'priorityMedium']}`}>
                        {r.priority}
                      </span>
                    </td>
                    <td className={styles.tdNote}>{r.implementationNote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        {/* SECTION 5: CERTIFICATION */}
        <Section number="5" title="Professional Certification">
          <p className={styles.bodyText} style={{ marginBottom: '24px' }}>
            I certify that this Fraud Risk Snapshot Report has been prepared in accordance with the professional standards of the Association of Certified Fraud Examiners (ACFE) and reflects my independent professional judgment based on information provided by the client.
          </p>
          <div className={styles.certBox}>
            <div className={styles.certMain}>
              <p className={styles.certName}>Chetachukwu Victor Nwigbo</p>
              <p className={styles.certCred}>Certified Fraud Examiner (CFE)</p>
              <p className={styles.certFirm}>Top Notch Systems and Services (TNSS), Lagos, Nigeria</p>
            </div>
            <div className={styles.certMeta}>
              <CertRow label="Date" value={today} />
              <CertRow label="Reference" value={ref} />
              <CertRow label="Credential" value="CFE | FMVA | IICFIP" />
            </div>
          </div>
        </Section>

      </div>

      {/* BOTTOM ACTION BAR */}
      <div className={styles.bottomBar}>
        <button className={styles.btnOutline} onClick={onReset}>Start New Assessment</button>
        <div className={styles.downloadGroup}>
          <button className={styles.btnDocx} onClick={handleDOCX}>Download Word (.docx)</button>
          <button className={styles.btnPdf} onClick={handlePDF}>Download PDF</button>
        </div>
      </div>
    </div>
  );
}

function Section({ number, title, children }) {
  return (
    <div className={styles.section}>
      <div className={styles.sectionHead}>
        <span className={styles.sectionNum}>{number}</span>
        <h2 className={styles.sectionTitle}>{title}</h2>
      </div>
      <div className={styles.sectionBody}>{children}</div>
    </div>
  );
}

function MetaRow({ label, value, highlight }) {
  return (
    <div className={styles.metaRow}>
      <span className={styles.metaLabel}>{label}</span>
      <span className={`${styles.metaValue} ${highlight ? styles.metaHighlight : ''}`}>{value}</span>
    </div>
  );
}

function CertRow({ label, value }) {
  return (
    <div className={styles.certRow}>
      <span className={styles.certRowLabel}>{label}:</span>
      <span className={styles.certRowValue}>{value}</span>
    </div>
  );
}

import { useState } from 'react';
import ReportDisplay from './ReportDisplay.jsx';
import styles from './App.module.css';

const EMPTY_FORM = {
  businessName: '', industry: '', staffCount: '', annualRevenue: '', contactPerson: '',
  financialAccessStaff: '', procurementProcess: '', lastAudit: '',
  paymentAuthorization: '', softwareAdminAccess: '',
  unexplainedShortages: '', staffDismissed: '', backgroundChecks: '',
  vendorReviews: '', whistleblowerChannel: '',
  recentIncident: ''
};

export default function App() {
  const [stage, setStage] = useState('form');
  const [form, setForm] = useState(EMPTY_FORM);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.businessName.trim() || !form.industry.trim()) {
      setError('Business Name and Industry are required before generating a report.');
      return;
    }
    setError('');
    setStage('loading');

    try {
      const res = await fetch('/.netlify/functions/generate-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ intakeData: form })
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || `Server error ${res.status}`);
      setReport(data.report);
      setStage('report');
    } catch (err) {
      setError(`Report generation failed: ${err.message}`);
      setStage('form');
    }
  };

  const handleReset = () => {
    setForm(EMPTY_FORM);
    setReport(null);
    setError('');
    setStage('form');
  };

  if (stage === 'loading') {
    return (
      <div className={styles.loadingScreen}>
        <div className={styles.loadingCard}>
          <div className={styles.spinner}></div>
          <h2>Generating Report</h2>
          <p>Analysing client intake data and preparing your Fraud Risk Snapshot Report.</p>
          <span>This typically takes 20 to 40 seconds.</span>
        </div>
      </div>
    );
  }

  if (stage === 'report' && report) {
    return <ReportDisplay report={report} intakeData={form} onReset={handleReset} />;
  }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.logo}>
            <span className={styles.logoMark}>TNSS</span>
            <div className={styles.logoText}>
              <span className={styles.logoTitle}>Fraud Risk Assessment Tool</span>
              <span className={styles.logoSub}>Top Notch Systems and Services</span>
            </div>
          </div>
          <div className={styles.headerBadge}>
            <span>CFE Certified</span>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.formWrap}>
          <div className={styles.formIntro}>
            <h1>Client Intake Form</h1>
            <p>Complete all sections. Click Generate Report when done. The tool calls the Claude API and returns a fully formatted, certified Fraud Risk Snapshot Report ready for download as PDF or Word.</p>
          </div>

          {error && (
            <div className={styles.errorBanner}>
              <strong>Error:</strong> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>

            {/* CLIENT INFO */}
            <section className={styles.formSection}>
              <div className={styles.sectionHead}>
                <span className={styles.sectionBadge}>CLIENT</span>
                <h2>Client Information</h2>
              </div>
              <div className={styles.grid2}>
                <Field label="Business Name" required>
                  <input name="businessName" value={form.businessName} onChange={handleChange} required placeholder="e.g. Bright Eagle Trading Ltd" />
                </Field>
                <Field label="Industry / Sector" required>
                  <input name="industry" value={form.industry} onChange={handleChange} required placeholder="e.g. Logistics, FMCG, Construction" />
                </Field>
                <Field label="Number of Staff">
                  <input name="staffCount" value={form.staffCount} onChange={handleChange} placeholder="e.g. 45" />
                </Field>
                <Field label="Annual Revenue (approximate)">
                  <input name="annualRevenue" value={form.annualRevenue} onChange={handleChange} placeholder="e.g. N120 million" />
                </Field>
              </div>
              <Field label="Contact Person and Title">
                <input name="contactPerson" value={form.contactPerson} onChange={handleChange} placeholder="e.g. Adebayo Okonkwo, Managing Director" />
              </Field>
            </section>

            {/* SECTION A */}
            <section className={styles.formSection}>
              <div className={styles.sectionHead}>
                <span className={styles.sectionBadge}>A</span>
                <h2>Operations and Controls</h2>
              </div>

              <Field label="Q1. How many staff members have direct access to cash, bank accounts, or financial transactions?">
                <textarea name="financialAccessStaff" value={form.financialAccessStaff} onChange={handleChange} rows={2} placeholder="e.g. 5 staff have access to the business account. 3 cashiers handle daily cash collections." />
              </Field>
              <Field label="Q2. Do you have a documented and enforced procurement and payment approval process? If yes, briefly describe it.">
                <textarea name="procurementProcess" value={form.procurementProcess} onChange={handleChange} rows={3} placeholder="e.g. Yes. All purchases above N50,000 require MD approval. Below that, the accountant approves." />
              </Field>
              <Field label="Q3. When was your last formal internal audit or financial review conducted, and by whom?">
                <textarea name="lastAudit" value={form.lastAudit} onChange={handleChange} rows={2} placeholder="e.g. Two years ago by an external accountant. No formal internal audit has been done since." />
              </Field>
              <Field label="Q4. Who authorizes payments above a set threshold? Is dual authorization required?">
                <textarea name="paymentAuthorization" value={form.paymentAuthorization} onChange={handleChange} rows={2} placeholder="e.g. The MD authorizes all payments. No dual authorization is in place." />
              </Field>
              <Field label="Q5. Who holds admin access to your accounting software, and how frequently is that access reviewed?">
                <textarea name="softwareAdminAccess" value={form.softwareAdminAccess} onChange={handleChange} rows={2} placeholder="e.g. The accountant and MD both have admin access to QuickBooks. Access has never been formally reviewed." />
              </Field>
            </section>

            {/* SECTION B */}
            <section className={styles.formSection}>
              <div className={styles.sectionHead}>
                <span className={styles.sectionBadge}>B</span>
                <h2>Risk Indicators</h2>
              </div>
              <Field label="Q6. Have you experienced unexplained inventory shortages, cash discrepancies, or revenue gaps in the last 12 months?">
                <textarea name="unexplainedShortages" value={form.unexplainedShortages} onChange={handleChange} rows={3} placeholder="e.g. Yes. A N2.4 million discrepancy appeared in Q3, attributed to stock count errors but never formally investigated." />
              </Field>
              <Field label="Q7. Have any staff members been dismissed or resigned under circumstances involving financial irregularities?">
                <textarea name="staffDismissed" value={form.staffDismissed} onChange={handleChange} rows={2} placeholder="e.g. One cashier resigned in April after a cash shortage was discovered at their till." />
              </Field>
              <Field label="Q8. Do you conduct background or reference checks on staff handling finances or procurement?">
                <textarea name="backgroundChecks" value={form.backgroundChecks} onChange={handleChange} rows={2} placeholder="e.g. We collect references but do not conduct formal background checks on finance staff." />
              </Field>
            </section>

            {/* SECTION C */}
            <section className={styles.formSection}>
              <div className={styles.sectionHead}>
                <span className={styles.sectionBadge}>C</span>
                <h2>Third Parties and Governance</h2>
              </div>
              <Field label="Q9. Are vendor and supplier relationships reviewed periodically for conflicts of interest or unusual transaction patterns?">
                <textarea name="vendorReviews" value={form.vendorReviews} onChange={handleChange} rows={2} placeholder="e.g. No formal vendor review process exists. We use the same suppliers as when the business started 6 years ago." />
              </Field>
              <Field label="Q10. Do you have a whistleblower or confidential reporting channel available to staff?">
                <textarea name="whistleblowerChannel" value={form.whistleblowerChannel} onChange={handleChange} rows={2} placeholder="e.g. No. Staff are expected to raise concerns directly with the MD." />
              </Field>
            </section>

            {/* SECTION D */}
            <section className={styles.formSection}>
              <div className={styles.sectionHead}>
                <span className={styles.sectionBadge}>D</span>
                <h2>Incident History</h2>
              </div>
              <Field label="Q11. Describe the most recent control failure, suspicious incident, or financial irregularity. If none, state: None to date.">
                <textarea name="recentIncident" value={form.recentIncident} onChange={handleChange} rows={4} placeholder="e.g. In January 2026, a supplier invoice was paid twice due to a system error. N350,000 was recovered after three months of follow-up." />
              </Field>
            </section>

            <div className={styles.formFooter}>
              <p className={styles.footerNote}>All information is treated as strictly confidential and used solely to generate this assessment.</p>
              <button type="submit" className={styles.btnPrimary}>
                Generate Fraud Risk Report
              </button>
            </div>

          </form>
        </div>
      </main>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>
        {label}
        {required && <span className={styles.required}> *</span>}
      </label>
      {children}
    </div>
  );
}

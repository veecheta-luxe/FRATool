import Anthropic from '@anthropic-ai/sdk';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json'
};

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: CORS_HEADERS, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    const { intakeData } = JSON.parse(event.body);

    if (!intakeData || !intakeData.businessName) {
      return {
        statusCode: 400,
        headers: CORS_HEADERS,
        body: JSON.stringify({ error: 'Business name is required to generate a report.' })
      };
    }

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4000,
      messages: [{ role: 'user', content: buildPrompt(intakeData) }]
    });

    const responseText = message.content[0].text;

    let reportData;
    try {
      reportData = JSON.parse(responseText);
    } catch {
      const match = responseText.match(/\{[\s\S]*\}/);
      if (!match) throw new Error('Could not parse structured report from model response.');
      reportData = JSON.parse(match[0]);
    }

    return {
      statusCode: 200,
      headers: CORS_HEADERS,
      body: JSON.stringify({ report: reportData })
    };
  } catch (err) {
    console.error('Report generation error:', err);
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: err.message || 'Internal server error. Check your API key in Netlify environment variables.' })
    };
  }
};

function buildPrompt(d) {
  return `You are a Certified Fraud Examiner (CFE) preparing a professional Fraud Risk Snapshot Report for a Nigerian business client. Based ONLY on the intake responses below, return a JSON object with the EXACT structure shown. Return ONLY the raw JSON object. No markdown backticks. No preamble. No explanation.

REQUIRED JSON STRUCTURE:
{
  "executiveSummary": "3 to 4 sentence paragraph covering overall risk posture, the single most critical observation, and the highest-priority action. Use formal audit language.",
  "overallRiskRating": "HIGH",
  "riskAreas": [
    {
      "name": "Name of the fraud risk area",
      "rating": "HIGH",
      "exposure": "2 to 3 sentences describing the specific exposure drawn only from intake data",
      "redFlags": [
        "Specific red flag 1 drawn from intake data",
        "Specific red flag 2 drawn from intake data",
        "Specific red flag 3 drawn from intake data"
      ],
      "recommendedControl": "One specific, implementable control action",
      "plainLanguageSummary": "One sentence a non-technical business owner can act on today"
    }
  ],
  "controlEnvironmentSummary": "One full paragraph assessing the overall state of the client internal controls based strictly on intake responses",
  "priorityRecommendations": [
    {
      "rank": 1,
      "recommendation": "Recommendation text",
      "priority": "Immediate",
      "implementationNote": "Brief practical implementation guidance"
    }
  ]
}

STRICT RULES:
- riskAreas array must contain EXACTLY 5 objects
- priorityRecommendations array must contain EXACTLY 5 objects
- overallRiskRating must be exactly one of: "HIGH", "MEDIUM", "LOW"
- Each riskArea rating must be exactly one of: "HIGH", "MEDIUM", "LOW"
- Each recommendation priority must be exactly one of: "Immediate", "Short-term", "Medium-term"
- Use formal professional audit language throughout
- Do not fabricate details absent from the intake responses. Where data is insufficient, flag it explicitly in that field.
- Do not use em-dashes anywhere in the output
- Return ONLY the raw JSON object

CLIENT INTAKE RESPONSES:

Business Name: ${d.businessName || 'Not provided'}
Industry/Sector: ${d.industry || 'Not provided'}
Number of Staff: ${d.staffCount || 'Not provided'}
Annual Revenue (approx): ${d.annualRevenue || 'Not provided'}
Contact Person: ${d.contactPerson || 'Not provided'}

SECTION A: OPERATIONS AND CONTROLS
Q1. Staff with direct financial access: ${d.financialAccessStaff || 'Not provided'}
Q2. Procurement and payment approval process: ${d.procurementProcess || 'Not provided'}
Q3. Last internal audit: ${d.lastAudit || 'Not provided'}
Q4. Payment authorization structure: ${d.paymentAuthorization || 'Not provided'}
Q5. Accounting software admin access: ${d.softwareAdminAccess || 'Not provided'}

SECTION B: RISK INDICATORS
Q6. Unexplained shortages or discrepancies in last 12 months: ${d.unexplainedShortages || 'Not provided'}
Q7. Staff dismissed or resigned under financial irregularity circumstances: ${d.staffDismissed || 'Not provided'}
Q8. Background checks on financial staff: ${d.backgroundChecks || 'Not provided'}

SECTION C: THIRD PARTIES AND GOVERNANCE
Q9. Vendor and supplier relationship reviews: ${d.vendorReviews || 'Not provided'}
Q10. Whistleblower or confidential reporting channel: ${d.whistleblowerChannel || 'Not provided'}

SECTION D: INCIDENT HISTORY
Q11. Most recent control failure, incident, or financial irregularity: ${d.recentIncident || 'Not provided'}`;
}

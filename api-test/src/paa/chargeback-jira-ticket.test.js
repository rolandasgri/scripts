import { describe, it, expect } from 'vitest';
import { optional } from '../lib/env.js';
import { callApi } from '../lib/http.js';

// pps-authorisation-adapter: ChargebackJiraTicketController.createTicket
// POST /api/v1/chargebacks/jira-tickets
// WARNING: creates a REAL ticket in the EPS Jira of the target environment.

const payload = () => ({
  summary: optional('PPA_JIRA_SUMMARY', 'API test chargeback (please ignore)'),
  description: optional('PPA_JIRA_DESCRIPTION', 'Created by api-test'),
  ppsAccountNumber: optional('PPA_JIRA_PPS_ACCOUNT_NUMBER', '99112233445599'),
  customerName: optional('PPA_JIRA_CUSTOMER_NAME', 'Jane Doe'),
  totalTransactionsWithinClaim: Number(optional('PPA_JIRA_TOTAL_TRANSACTIONS', '2')),
  totalValueOfClaim: Number(optional('PPA_JIRA_TOTAL_VALUE', '12.50')),
  currency: optional('PPA_JIRA_CURRENCY', 'GBP'),
});

describe('paa: POST chargebacks/jira-tickets', () => {

  const ctx = {
    baseUrlEnv: 'PAA_BASE_URL',
    contentType: 'application/json',
    auth: 'TIDE',
    userId: optional('TIDE_USER_ID', '12312313'),
    companyId: optional('TIDE_COMPANY_ID', '22233344'),
  };

  it('createTicket: returns 200 with the key of the created Jira ticket', async () => {

    const res = await callApi(ctx, 'POST', '/api/v1/chargebacks/jira-tickets', { body: payload() });

    console.log("Ticket created: ", res.body.jiraTicketId);

    expect(res.status).toBe(200);
    expect(res.body.jiraTicketId).toMatch(/^CSD-/);
  });

});

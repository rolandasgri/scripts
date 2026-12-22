import { describe, it, expect } from 'vitest';
import { randomUUID } from 'node:crypto';
import { optional } from '../lib/env.js';
import { callApi } from '../lib/http.js';

// pps-authorisation-adapter: ChargebackJiraTicketController.createTicket
// POST /api/v1/chargebacks/jira-tickets
// WARNING: creates a REAL ticket in the EPS Jira of the target environment.

const payload = () => ({
  chargebackId: optional('PPA_JIRA_CHARGEBACK_ID', randomUUID()),
  tideAccountId: optional('PPA_JIRA_TIDE_ACCOUNT_ID', 'tide-account-1'),
  tideCardId: optional('PPA_JIRA_TIDE_CARD_ID', '6a9e282a-4e6f-4211-b84e-012c6003663f'),
  transactionId: optional('PPA_JIRA_TRANSACTION_ID', randomUUID()),
  externalTransactionId: optional('PPA_JIRA_EXTERNAL_TRANSACTION_ID', 'API-TEST-TX-REF-2-STG'),
  cause: optional('PPA_JIRA_CAUSE', 'This is test, we from Tide are testing automated ticket creation. Disregard and close this ticket please.'),
  amount: Number(optional('PPA_JIRA_AMOUNT', '12.50')),
  currency: optional('PPA_JIRA_CURRENCY', 'GBP'),
});

describe('paa: POST chargebacks/jira-tickets', () => {

  const ctx = {
    baseUrlEnv: 'PAA_BASE_URL',
    contentType: 'application/vnd.tide.pps-authorisation-adapter.create-pps-chargeback-jira-ticket+json;version=1',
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

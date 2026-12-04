import { describe, it, expect } from 'vitest';
import { randomUUID } from 'node:crypto';
import { cps } from './client.js';
import { required, optional } from '../lib/env.js';

// card-payment-svc: ChargebackController.updateStatusToPresented
// PUT /api/v4/chargebacks/{transactionId}/presented
const CONTENT_TYPE = 'application/vnd.tide.card-payment-svc.chargeback-presented+json;version=1';
const path = (tid) => `/api/v4/chargebacks/${tid}/presented`;
const headers = { 'Content-Type': CONTENT_TYPE };

const payload = () => ({
  data: {
    chargebackId: optional('CPS_CHARGEBACK_ID', '11223344'),
    amount: optional('CPS_CHARGEBACK_AMOUNT', '44.55'),
    currency: optional('CPS_CHARGEBACK_CURRENCY', 'GBP'),
    claimId: optional('CPS_CLAIM_ID', '55667788'),
    decisionCode: optional('CPS_DECISION_CODE', '1103'),
    decisionDescription: optional('CPS_DECISION_DESCRIPTION', 'decision'),
  },
});

describe('cps: PUT chargebacks/{tid}/presented', () => {
  // MUTATES DATA: moves the chargeback identified by CPS_CHARGEBACK_TID to PRESENTED.
  it('presented: returns 200 for an existing chargeback', async () => {

    const tid = required('CPS_CHARGEBACK_TID');
    const res = await cps.request('PUT', path(tid), { headers, body: payload() });

    expect(res.status).toBe(200);
    expect(res.body.links.self).toBe(`/api/v4/chargebacks/${tid}/status`);
  });

});

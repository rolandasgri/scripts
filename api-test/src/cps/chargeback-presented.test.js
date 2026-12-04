import { describe, it, expect } from 'vitest';
import { required, optional } from '../lib/env.js';
import { callApi } from '../lib/http.js';

// card-payment-svc: ChargebackController.updateStatusToPresented
// PUT /api/v4/chargebacks/{transactionId}/presented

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

  const ctx = {
    baseUrlEnv: 'CPS_BASE_URL',
    contentType: 'application/vnd.tide.card-payment-svc.chargeback-presented+json;version=1',
    auth: 'TIDE',
    userId: "12312313",       // required('TIDE_USER_ID'),
    companyId: "22233344",    // required('TIDE_COMPANY_ID'),
  };

  it('presented: returns 200 for an existing chargeback', async () => {

    const tid = required('CPS_CHARGEBACK_TXN_ID');
    const res = await callApi(ctx, 'PUT', `/api/v4/chargebacks/${tid}/presented`, { body: payload() });

    expect(res.status).toBe(200);
    expect(res.body.links.self).toBe(`/api/v4/chargebacks/${tid}/status`);
  });

});

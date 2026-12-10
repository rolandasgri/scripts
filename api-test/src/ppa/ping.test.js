import { describe, it, expect } from 'vitest';
import { optional } from '../lib/env.js';
import { callApi } from '../lib/http.js';

// paymentology-payments-adapter: PingController.ping
// GET /api/ping
// Calls the Paymentology ping endpoint for the country of business in the caller's token.
// The endpoint is @RequireInternalService, so the token must carry a service role (BATCH_JOB).

describe('ppa: GET /api/ping', () => {

  const ctx = {
    baseUrlEnv: 'PPA_BASE_URL',
    auth: 'TIDE',
    userId: optional('TIDE_USER_ID', '12312313'),
    companyId: optional('TIDE_COMPANY_ID', '22233344'),
    countryOfBusiness: optional('PPA_COUNTRY_OF_BUSINESS', 'GB'),
  };

  it('ping: returns 200 when Paymentology responds to the ping', async () => {

    const res = await callApi(ctx, 'GET', '/api/ping');

    expect(res.status).toBe(200);
    expect(res.body.data).toBeDefined();
    expect(res.body.links.self).toBe('/api/ping');
  });

  it('createIntake: returns 200 when Paymentology responds to the create dispute intake', async () => {

    const res = await callApi(ctx, 'POST', '/api/disputes/intake');

    expect(res.status).toBe(200);
    expect(res.body.data).toBeDefined();
    expect(res.body.links.self).toBe('/api/ping');

    console.log("dispute intake answer", JSON.stringify(res.body.data));
  });



});

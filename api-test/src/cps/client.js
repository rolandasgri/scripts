import { createClient } from '../lib/http.js';
import { required } from '../lib/env.js';

export const cps = createClient({
  baseUrl: required('CPS_BASE_URL'),
  token: required('CPS_TOKEN'),
});

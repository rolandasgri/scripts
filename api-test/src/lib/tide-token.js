import moment from 'moment';
import cryptoJs from 'crypto-js';
import lodash from 'lodash';
import { v4 as uuidv4 } from 'uuid';

// Global regexes: lodash.replace with a string pattern only replaces the first match.
function base64StringToUrlEncode(base64String) {
    return lodash.replace(lodash.replace(base64String, /\+/g, '-'), /\//g, '_').split('=')[0];
}

export function generateTideToken({ secret, userId, companyId, countryOfBusiness }) {

    const dateTimeFormat = 'YYYY-MM-DDTHH:mm:ss.SSSSSSZ';
    const ttl = moment.utc().add(1, 'days');

    const tokenData = {
        "user": {
            "id": userId,
            "type": "NORMAL_USER"
        },
        "authorities": [ "CONSENT_ACCESS_KEY", "CLIENT_KEY", "ACTIVE_INSTALLATION", "BATCH_JOB", "ACCESS_KEY", "OPEN_BANKING_GATEWAY", "STAFF_USER", "ACTIVE_INSTALLATION", "WEB_ACCESS_KEY", "AcquiringReadWriteAll","AccountVerificationLetterReadAll", "IntlAccountsReadWriteAll", "IntlFxRateReadWriteAll", "AccountsWriteAll", "IntlPaymentsReadWriteAll" ],

        "installation": {
            "id":-1
        }
    }

    const tokenPayload = {
        "timeToLive": "" + ttl.format(dateTimeFormat) + "[UTC]",
        "data": JSON.stringify(tokenData),
        "userId": "" + userId,
        "principalUserId": "" + userId,
        "staffUserId": "" + userId,
        "companyId": "" + companyId,
        "credentialId": "" + companyId,
        "actionDetails": "{ \"consentId\": \"c68c886d-a7f7-41c6-95f7-0b99a0925dc3\" }", // Used only to test SCA flow
        "requestId": uuidv4(),
        "iss": "tide",
        "version": 2
    }

    // Optional: only services that read the country of business from the token need it (e.g. ppa /api/ping)
    if (countryOfBusiness) tokenPayload.countryOfBusiness = countryOfBusiness;

    const tokenPayloadAsString = JSON.stringify(tokenPayload);
    const tokenToSign = "eyJhbGciOiJIUzI1NiJ9." + base64StringToUrlEncode(btoa(tokenPayloadAsString));
    const tokenSignature = base64StringToUrlEncode(cryptoJs.HmacSHA256(tokenToSign, secret).toString(cryptoJs.enc.Base64));

    return tokenToSign + "." + tokenSignature;
}

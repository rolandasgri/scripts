const moment = require('moment');
const cryptoJs = require('crypto-js');
const lodash = require('lodash');
const uuid = require('uuid');

function base64StringToUrlEncode(base64String) {
    return lodash.replace(lodash.replace(base64String, '\+', '-'), '/', '_').split('=')[0];
}

function generateTideToken(secret, userId, companyId) {

    const secret = pm.environment.get('tideJwtSecret');
    const userId = pm.environment.get('userId');
    const companyId = pm.environment.get('companyId');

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
        "requestId": uuid.v4(),
        "iss": "tide",
        "version": 2
    }

    const tokenPayloadAsString = JSON.stringify(tokenPayload);
    const tokenToSign = "eyJhbGciOiJIUzI1NiJ9." + base64StringToUrlEncode(btoa(tokenPayloadAsString));
    const tokenSignature = base64StringToUrlEncode(cryptoJs.HmacSHA256(tokenToSign, secret).toString(cryptoJs.enc.Base64));

    return tokenToSign + "." + tokenSignature;
}



// This script is to generate ledger updates fox stuck ledger transactions in the ledger inbox
// This happened when EPS sent different time in initiationInfo field.
// See https://tideaccount.atlassian.net/browse/PAYSBA-54515


//to get payloads, select from ledger inbox:
// select '["' || id || '",' || payload || '],' from tide_inbox ti where creation_date_time <= now() - interval '1 hour'

//////////////////////////////////////////////////////////////////////////////////////////////////////
///////   NB !!!! when creating manual fixes for deletion from tide_inbox, 
///////   first delete from tide_inbox_recovery (as it has FK), only then in tide_inbox 
//////////////////////////////////////////////////////////////////////////////////////////////////////


const payloads = [

 ["767246182","{\"accountId\":\"be6aaa2e-8d3e-450a-9f34-4a05ae0df254\",\"externalTransactionTrackingId\":\"2611251319253868\",\"transactionReference\":\"2611251319253868\",\"creditDebitIndicator\":\"DEBIT\",\"status\":\"DECLINED\",\"bookingDateTime\":\"2026-11-25T13:19:26.000Z\",\"valueDateTime\":\"2026-11-25T13:19:26.000Z\",\"amount\":{\"amount\":3236,\"currency\":\"GBP\",\"currencyExponent\":2},\"proprietaryBankTransactionCode\":{\"code\":\"CARD_TRANSACTION\",\"issuer\":\"TIDE\"},\"sequenceNumber\":1,\"localInstrument\":\"MASTERCARD\",\"merchantDetails\":{\"merchantName\":\"AMAZON.CO.UK           LONDON\",\"merchantCategoryCode\":\"5399\",\"merchantIdentifier\":\"18505-RTM8SIGSSD4N4AY-1N8JjjPpQ35brEX\",\"merchantCountry\":\"GB\"},\"cardInstrument\":{\"authorisationType\":\"ECOMMERCE\",\"identification\":\"559908******4066\",\"cardId\":\"14cbc09f-ce7d-4089-80a6-943bd440d4e5\"},\"supplementaryData\":{\"statusReason\":\"EXTERNAL_ENDPOINT_NOT_REACHABLE\",\"issuerInstitution\":\"CB\",\"additionalData\":{\"referencedEntity\":{\"type\":\"CPS_TRANSACTION\",\"id\":\"f055ea59-c75e-4cf5-a9da-5426e6702dc8\"},\"topUpStatus\":\"NOT_INITIATED\",\"linkedTransactionIds\":[\"f055ea59-c75e-4cf5-a9da-5426e6702dc8\"],\"provider\":\"EPS\"},\"feeAmount\":{\"amount\":0,\"currency\":\"GBP\",\"currencyExponent\":2},\"initiationInfo\":{\"userId\":\"bb199579-d25d-4a3e-9995-79d25d0a3e64\",\"performedOn\":\"2026-11-25T13:19:26.000Z\"}},\"maxNegativeBalanceAmount\":{\"amount\":10000000000,\"currency\":\"GBP\",\"currencyExponent\":2},\"payloadType\":\"application/vnd.tide.process-transaction.v1.0\"}"],


];



const refs = [

    "2611251319253868",

];

function containsRef(r) {
	return refs.includes(r);
}

let inboxIds = [];
let updateSqls = [];

const timeRe = /\d\d\d\d-\d\d-\d\dT\d\d:\d\d:\d\d\.\d\d\d/;

function generateForPayload(pair) {

	let id = pair[0];
	let p = pair[1];
	let json = JSON.parse(p);
	let ref = json.transactionReference;
	if (!containsRef(ref)) return;
	console.log("got ref: ", json.transactionReference);

	let inInfo = json.supplementaryData.initiationInfo;
	let bookingTime = inInfo.performedOn;
	let bookingTimeForUpdate = bookingTime.match(timeRe)[0];

	console.log("book time for upd:", bookingTimeForUpdate);

	let initInfo = {...inInfo, performedOn:bookingTimeForUpdate + "+00:00"};

	//update tide_transaction set booking_date_time = '2026-05-11T14:43:33.000 +00', initiation_info = '{"userId":"2ca90eb3-a498-4455-a90e-b3a498d455ce","performedOn":"2026-05-11T14:43:33.000+00:00"}' where transaction_reference='2605111543321883';
	let updateSql = "update tide_transaction set booking_date_time = '" + bookingTimeForUpdate + " +00', initiation_info = '" + JSON.stringify(initInfo) +"' where transaction_reference='" + ref + "';";

	console.log("upd sql: \n", updateSql);

	inboxIds.push(id);

}

function generateInboxUpdates() {

	let todayDate = (new Date()).toISOString().split("T")[0];

	const ids = inboxIds.join(", ");
	console.log("\nupdate tide_inbox set retry_count = 0 where id in (" + ids + ");");

	console.log("\nupdate tide_inbox_recovery set recovery_date_time = '" + todayDate + " 00:00:00.000' where inbox_event_id in (" + ids + ");\n\n");

}

payloads.forEach(generateForPayload);
generateInboxUpdates();




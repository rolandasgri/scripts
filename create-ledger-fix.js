

// This script is to generate ledger updates fox stuck ledger transactions in the ledger inbox
// This happened when EPS sent different time in initiationInfo field.
// See https://tideaccount.atlassian.net/browse/PAYSBA-54515


//to get payloads, select from ledger inbox:
// select '["' || id || '",' || payload || '],' from tide_inbox ti 

//////////////////////////////////////////////////////////////////////////////////////////////////////
///////   NB !!!! when creating manual fixes for deletion from tide_inbox, 
///////   first delete from tide_inbox_recovery (as it has FK), only then in tide_inbox 
//////////////////////////////////////////////////////////////////////////////////////////////////////


const payloads = [


// initiation
 ["761632859","{\"accountId\":\"46826c53-5abf-4f95-889f-6c0416f3178b\",\"externalTransactionTrackingId\":\"26111814270925608\",\"transactionReference\":\"26111814270925608\",\"creditDebitIndicator\":\"DEBIT\",\"status\":\"DECLINED\",\"bookingDateTime\":\"2026-11-18T14:27:10.000Z\",\"valueDateTime\":\"2026-11-18T14:27:10.000Z\",\"amount\":{\"amount\":6303,\"currency\":\"GBP\",\"currencyExponent\":2},\"proprietaryBankTransactionCode\":{\"code\":\"CARD_TRANSACTION\",\"issuer\":\"TIDE\"},\"sequenceNumber\":1,\"localInstrument\":\"MASTERCARD\",\"merchantDetails\":{\"merchantName\":\"HOME BARGAINS          HOLYHEAD\",\"merchantCategoryCode\":\"5399\",\"merchantIdentifier\":\"15909-33173915-UNKNOWN\",\"merchantCountry\":\"GB\"},\"cardInstrument\":{\"authorisationType\":\"CONTACTLESS_DEVICE\",\"identification\":\"559908******7025\",\"cardId\":\"4897e7b7-c4e7-406f-8165-fdbfcda9cdcb\"},\"supplementaryData\":{\"statusReason\":\"EXTERNAL_ENDPOINT_NOT_REACHABLE\",\"issuerInstitution\":\"CB\",\"additionalData\":{\"referencedEntity\":{\"type\":\"CPS_TRANSACTION\",\"id\":\"406ae719-0c50-4c3a-8bac-e63862f7e139\"},\"topUpStatus\":\"NOT_INITIATED\",\"linkedTransactionIds\":[\"406ae719-0c50-4c3a-8bac-e63862f7e139\"],\"provider\":\"EPS\"},\"feeAmount\":{\"amount\":0,\"currency\":\"GBP\",\"currencyExponent\":2},\"initiationInfo\":{\"userId\":\"5eeaaf05-6468-406a-aaaf-056468a06a2b\",\"performedOn\":\"2026-11-18T14:27:10.000Z\"}},\"maxNegativeBalanceAmount\":{\"amount\":10000000000,\"currency\":\"GBP\",\"currencyExponent\":2},\"payloadType\":\"application/vnd.tide.process-transaction.v1.0\"}"],


// initiation
 ["763474872","{\"accountId\":\"f34e7a62-6ef7-4729-a475-c26dc6e4986b\",\"externalTransactionTrackingId\":\"2611201521502039\",\"transactionReference\":\"2611201521502039\",\"creditDebitIndicator\":\"DEBIT\",\"status\":\"DECLINED\",\"bookingDateTime\":\"2026-11-20T15:21:51.000Z\",\"valueDateTime\":\"2026-11-20T15:21:51.000Z\",\"amount\":{\"amount\":6565,\"currency\":\"GBP\",\"currencyExponent\":2},\"proprietaryBankTransactionCode\":{\"code\":\"CARD_TRANSACTION\",\"issuer\":\"TIDE\"},\"sequenceNumber\":1,\"localInstrument\":\"MASTERCARD\",\"merchantDetails\":{\"merchantName\":\"MFG WEDNESBURY         WEDNESBURY\",\"merchantCategoryCode\":\"5541\",\"merchantIdentifier\":\"15804-21715064-UNKNOWN\",\"merchantCountry\":\"GB\"},\"cardInstrument\":{\"authorisationType\":\"CHIP\",\"identification\":\"559908******5586\",\"cardId\":\"6d8fb4b3-315f-46b5-9a23-f5049c2775d1\"},\"supplementaryData\":{\"statusReason\":\"EXTERNAL_ENDPOINT_NOT_REACHABLE\",\"issuerInstitution\":\"CB\",\"additionalData\":{\"referencedEntity\":{\"type\":\"CPS_TRANSACTION\",\"id\":\"4b28debf-1335-40a6-bd88-60d6fe554afa\"},\"topUpStatus\":\"NOT_INITIATED\",\"linkedTransactionIds\":[\"4b28debf-1335-40a6-bd88-60d6fe554afa\"],\"provider\":\"EPS\"},\"feeAmount\":{\"amount\":0,\"currency\":\"GBP\",\"currencyExponent\":2},\"initiationInfo\":{\"userId\":\"bc1fdcec-9ee5-4487-9fdc-ec9ee5d4878a\",\"performedOn\":\"2026-11-20T15:21:51.000Z\"}},\"maxNegativeBalanceAmount\":{\"amount\":10000000000,\"currency\":\"GBP\",\"currencyExponent\":2},\"payloadType\":\"application/vnd.tide.process-transaction.v1.0\"}"],




];



const refs = [

    "26111814270925608",
    "2611201521502039",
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




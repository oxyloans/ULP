/**
 * api/afterlogin-user.js
 * All user API calls that require an auth token.
 * All functions hit real endpoints — no dummy data.
 */

import { get, post, put, patch } from './client';
import { getUserId } from './client';

// ══════════════════════════════════════════════════════════════════════════════
// WALLET
// ══════════════════════════════════════════════════════════════════════════════

export async function getWalletBalance() {
  const userId = getUserId();
  return get(`/oxybrick-service/cashfree/getAllUtrDetails/${userId}`);
}

export async function getWalletHistory() {
  const userId = getUserId();
  return get(`/oxybrick-service/cashfree/getAllUtrDetails/${userId}`);
}

export async function uploadWalletSlipFile(file,companyName) {
  const userId = getUserId();
  const form   = new FormData();
  form.append('file', file);
  return post(
    `/upload-service/uploadWalletBalanceSlip?userId=${userId}&fileType=walletload&companyName=${companyName}`,
    form
  );
}

export async function submitWalletSlip({ documentId, transactionAmount, transactionDate, utrNumber }) {
  const userId = getUserId();
  return post('/oxybrick-service/cashfree/saveUtrDetails', {
    documentId,
    transactionAmount,
    transactionDate,
    userId,
    utrNumber,
  });
}

export async function uploadDepositSlip({ file, transactionAmount, transactionDate, utrNumber, companyName }) {
  const uploadResult = await uploadWalletSlipFile(file, companyName);
  const documentId   = uploadResult.id ?? uploadResult.documentId;
  if (!documentId) throw new Error('File upload failed — no document ID returned.');
  return submitWalletSlip({ documentId, transactionAmount, transactionDate, utrNumber });
}

export async function analyzeDepositSlip(file) {
  const form = new FormData();
  form.append('file', file);
  return post('/wallet-service/wallet/analyze-slip', form);
}

export async function getAdminBankDetailsInfo() {
  return get('/oxybrick-service/cashfree/getAdminBankDetailsInfo');
}

export async function walletWithdrawal(amount) {
  const userId = getUserId();
  return post('/oxybrick-service/walletWithdrawal', {
    amount,
    userId,
  });
}

export async function getWalletWithdrawalRequests() {
  const userId = getUserId();
  return get(`/oxybrick-service/getWalletWithdrawal?userId=${encodeURIComponent(userId)}`);
}

export async function getUserUtrDetails() {
  const userId = getUserId();
  return get(`/oxybrick-service/cashfree/getUerUtrDetails/${userId}`);
}

// ══════════════════════════════════════════════════════════════════════════════
// SD LOTS / DEALS
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /oxybrick-service/getDealsBasedOnDealType/NORMAL/{globalDealType}
 * globalDealType: SDLOT | GOLDLOT | ASSET | REALGOLD
 * Returns array of deals with shape:
 * { id, dealAmount, dealName, fundsAcceptanceStartDate, fundsAcceptanceEndDate,
 *   duration, loanActiveDate, emiEndDate, dealType, dealSubType, dealStatus,
 *   globalDealType, minimumParticipation, maxParticipation,
 *   monthlyInterest, quartelyInterest, halfInterest, yearlyInterest }
 */
export async function getSdLots(globalDealType) {
  return get('/oxybrick-service/getDealsBasedOnDealType/NORMAL/' + globalDealType);
}

/**
 * GET /oxybrick-service/getDealData/{dealId}
 * Returns single deal object (same shape as above).
 */
export async function getSdLotDetail(id) {
  return get(`/oxybrick-service/getDealData/${id}`);
  // return get(`/oxybrick-service/getDealData/a72493e3-dadf-43aa-8034-df67182273fb`);
}

export async function participateInSdLot({ sdLotId, amount }) {
  return post('/sd-lot-service/sd-lot/participate', { sdLotId, amount });
}

/**
 * PATCH /oxybrick-service/participationAndUpdate
 * Body: { dealId, lenderReturnsType, participatedAmount, rateofinterest, userId }
 * For REALGOLD deals: participatedAmount = 0, participatedGoldGrams = grams invested
 */
export async function participateInDeal({ dealId, lenderReturnsType, participatedAmount, rateofinterest, participatedGoldGrams }) {
  const userId = getUserId();
  const body = {
    dealId,
    lenderReturnsType,
    participatedAmount,
    rateofinterest,
    userId,
  };
  if (participatedGoldGrams !== undefined) body.participatedGoldGrams = participatedGoldGrams;
  return patch('/oxybrick-service/participationAndUpdate', body);
}

/**
 * PATCH /oxybrick-service/updateInterestAndPrincipalReturnChoice
 * Body: { dealId, interestReturningType, principalReturningType, userId }
 */
export async function updateReturnPreferences({ dealId, interestReturningType, principalReturningType }) {
  const userId = getUserId();
  return patch('/oxybrick-service/updateInterestAndPrincipalReturnChoice', {
    dealId,
    interestReturningType,
    principalReturningType,
    userId,
  });
}

/**
 * GET /oxybrick-service/allLoanActiveDeals/{month}/{year}/{startDate}/{endDate}
 * Example:
 * /oxybrick-service/allLoanActiveDeals/May/2026/30-05-2026/30-05-2026
 */
export async function getAllLoanActiveDeals({ monthName, year, startDate, endDate }) {
  const month = encodeURIComponent(String(monthName ?? '').trim());
  const y = encodeURIComponent(String(year ?? '').trim());
  const from = encodeURIComponent(String(startDate ?? '').trim());
  const to = encodeURIComponent(String(endDate ?? '').trim());
  return get(`/oxybrick-service/allLoanActiveDeals/${month}/${y}/${from}/${to}`);
}

// ══════════════════════════════════════════════════════════════════════════════
// FAMILY
// ══════════════════════════════════════════════════════════════════════════════

export async function getFamilyMembers() {
  return get('/user-service/family/members');
}

export async function addFamilyMemberRequest({ lrId, relation }) {
  return post('/user-service/family/add-request', { lrId, relation });
}

/**
 * GET /user-service/family/oxyloans-members
 * Returns family members who are linked via the OxyLoans platform.
 * Used exclusively in the OxyLoans section after "Get OxyLoans Data" completes.
 * Response: [{ id, name, lrId, relation, phone, email, status, isHeadOfFamily }]
 */
export async function getFamilyMembersForOxyloans() {
  return get('/user-service/family/oxyloans-members');
}

/**
 * POST /user-service/family/set-head
 * Designates a family member as the Head of Family for OxyLoans.
 * Body: { memberId }
 * The Head of Family becomes the primary contact for support queries raised
 * by any member of the family on the OxyLoans platform.
 */
export async function setHeadOfFamily(memberId) {
  const userId = getUserId();
  return post('/user-service/family/set-head', { memberId, requestedBy: userId });
}

/**
 * POST /user-service/family/remove-member
 * Removes a member from the family group (OxyLoans context).
 * Only the Head of Family (or the member themselves) can trigger this.
 */
export async function removeFamilyMember(memberId) {
  const userId = getUserId();
  return post('/user-service/family/remove-member', { memberId, requestedBy: userId });
}

// ══════════════════════════════════════════════════════════════════════════════
// DASHBOARD / FINANCIALS
// ══════════════════════════════════════════════════════════════════════════════

export async function getMemberFinancials(memberId) {
  return get(`/user-service/financials/${memberId}`);
}

export async function getFamilyAggregate() {
  return get('/user-service/financials/family');
}

export async function getRevenueReport() {
  return get('/user-service/financials/revenue');
}

// ══════════════════════════════════════════════════════════════════════════════
// RUNNING DEALS (Participated)
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /oxybrick-service/getRunningDeals/{userId}/{goldDealType}
 * Returns: { userId, userName, mobileNumber, participationInfo: [...] }
 */
export async function getRunningDeals(goldDealType) {
  const userId = getUserId();
  return get(`/oxybrick-service/getRunningDeals/${userId}/${goldDealType}`);
}

/**
 * GET /oxybrick-service/userOfflineParticipationDealsInfo/{lenderId}
 * Returns migrated/offline participation deal rows for a lender/user.
 * Pass lenderId from getMigrationOxyloansUserInfo; falls back to userId.
 */
export async function getUserOfflineParticipationDealsInfo(lenderId) {
  const id = lenderId ?? getUserId();
  return get(`/oxybrick-service/userOfflineParticipationDealsInfo/${id}`);
}

// ══════════════════════════════════════════════════════════════════════════════
// PROFILE  — GET /student-service/user/profile?id={userId}
// ══════════════════════════════════════════════════════════════════════════════

export async function getUserProfile() {
  const userId = getUserId();
  return get(`/student-service/user/profile?id=${userId}`);
}

export async function updateUserProfile({ name, email, phone }) {
  return put('/user-service/user/profile', { name, email, phone });
}

// ══════════════════════════════════════════════════════════════════════════════
// GOLD DEALS
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /oxybrick-service/{userId}/getUserGainedPercentage
 * Returns overall + per-deal gold earnings for the logged-in user.
 */
export async function getGoldDealsEarnings() {
  const userId = getUserId();
  return get(`/oxybrick-service/${userId}/getUserGainedPercentage`);
}

/**
 * GET /oxybrick-service/getAllParticipation/{userId}
 * Returns all participations for the logged-in user.
 */
export async function getAllParticipationByUser() {
  const userId = getUserId();
  return get(`/oxybrick-service/getAllParticipation/${userId}`);
}

/**
 * GET /oxybrick-service/{userId}/{dealId}/goldGrowthPercentage
 * Returns gold growth breakdown for a specific deal.
 */
export async function getGoldGrowthDetail(dealId) {
  const userId = getUserId();
  return get(`/oxybrick-service/${userId}/${dealId}/goldGrowthPercentage`);
}

/**
 * GET /oxybrick-service/userInterestCalculations?propertyId={propertyId}&userId={userId}
 * Returns interest payout schedule for logged-in user and selected property.
 */
export async function getUserInterestCalculations(propertyId) {
  const userId = getUserId();
  return get(`/oxybrick-service/userInterestCalculations?propertyId=${propertyId}&userId=${userId}`);
}

/**
 * GET /oxybrick-service
 * Fetches all open property deals. Filter to propertyType === 'GOLDLOT' on the client.
 */
export async function getGoldLotDeals({ pageIndex = 0, pageSize = 100, search = 'OPEN', sortBy = 'id', sortOrder = 'DESC' } = {}) {
  return get(`/oxybrick-service?pageIndex=${pageIndex}&pageSize=${pageSize}&search=${search}&sortBy=${sortBy}&sortOrder=${sortOrder}`);
}

/**
 * GET /oxybrick-service/{id}
 * Fetch a single property/deal by id.
 */
export async function getPropertyById(id) {
  return get(`/oxybrick-service/${id}`);
}

/**
 * GET /oxybrick-service/getAllparticipations?propertyId={propertyId}&userId={userId}
 */
export async function getGoldParticipationDetails(propertyId) {
  const userId = getUserId();
  return get(`/oxybrick-service/getAllparticipations?propertyId=${propertyId}&userId=${userId}`);
}

/**
 * GET /oxybrick-service/api/download/mou?propertyId={propertyId}&userId={userId}
 * Returns blob data.
 */
export async function downloadGoldMou(propertyId, userId) {
  return get(`/oxybrick-service/api/download/mou?propertyId=${propertyId}&userId=${userId}`, {
    responseType: 'blob',
  });
}

/**
 * Download MOU for the current logged-in user.
 */
export async function downloadGoldMouForCurrentUser(propertyId) {
  const userId = getUserId();
  return get(`/oxybrick-service/api/download/mou?propertyId=${propertyId}&userId=${userId}`, {
    responseType: 'blob',
  });
}

/**
 * POST /upload-service/participationPaymentFeeUpload
 * Query params:
 * propertyId, fileType=investment, userId, participationId, paymentAmount
 */
export async function uploadGoldParticipationSlip({ propertyId, participationId, amount, file }) {
  const userId = getUserId();
  const formData = new FormData();
  formData.append('file', file);
  return post(
    `/upload-service/participationPaymentFeeUpload?propertyId=${propertyId}&fileType=investment&userId=${userId}&participationId=${participationId}&paymentAmount=${amount}`,
    formData
  );
}

/**
 * POST /upload-service/downloadParticipationPaymentFeeUpload
 */
export async function getGoldParticipationSlips({ propertyId, participationId }) {
  const userId = getUserId();
  return post(
    `/upload-service/downloadParticipationPaymentFeeUpload?fileType=investment&userId=${userId}&propertyId=${propertyId}&participationId=${participationId}`,
    null
  );
}

/**
 * PATCH /upload-service/updateUserDescription/{documentId}?description={description}
 */
export async function updateSlipDescription({ documentId, description }) {
  return patch(`/upload-service/updateUserDescription/${documentId}?description=${encodeURIComponent(description ?? '')}`, null);
}

// ══════════════════════════════════════════════════════════════════════════════
// MIGRATE DATA
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /oxybrick-service/getMigrationOxyloansUserInfo/{userId}
 * Returns lenderId and migration info for the logged-in user.
 */
export async function getMigrationOxyloansUserInfo() {
  const userId = getUserId();
  return get(`/oxybrick-service/getMigrationOxyloansUserInfo/${userId}`);
}

/**
 * POST /oxybrick-service/migratedUsersData
 * Body: { lenderId, migrationConsent, mobileNumber, password, userId, userName }
 */
export async function migrateUserData({ lenderId, migrationConsent = 'yes', mobileNumber, password, userName }) {
  const userId = getUserId();
  return post('/oxybrick-service/migratedUsersData', {
    lenderId,
    migrationConsent,
    mobileNumber,
    password,
    userId,
    userName,
  });
}

// ══════════════════════════════════════════════════════════════════════════════
// OXYLOANS EXTERNAL (fintech.oxyloans.com)
// ══════════════════════════════════════════════════════════════════════════════

const FINTECH_BASE = 'https://fintech.oxyloans.com';

/**
 * POST https://fintech.oxyloans.com/oxyloans/v1/user/external/encrypt
 * Returns encryptedData string used as header for subsequent calls.
 */
export async function getOxyloansEncryptKey() {
  const res = await fetch(`${FINTECH_BASE}/oxyloans/v1/user/external/encrypt`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!res.ok) throw new Error(`Encrypt failed: ${res.status}`);
  const data = await res.json();
  return data.encryptedData ?? data; // extract encryptedData field
}

/**
 * GET https://fintech.oxyloans.com/oxyloans/v1/user/external/lender/{lenderId}/contactInfo
 * Header: encryptedData
 * Returns: { lenderName, mobileNumber, email, ... }
 */
export async function getOxyloansLenderContactInfo(lenderId, encryptedData) {
  if (!/^\d+$/.test(lenderId)) throw new Error('Invalid lenderId');
  const res = await fetch(`${FINTECH_BASE}/oxyloans/v1/user/external/lender/${lenderId}/contactInfo`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json', 'X-Api-Key': encryptedData },
  });
  if (!res.ok) throw new Error(`Contact info failed: ${res.status}`);
  return res.json();
}

/**
 * POST /auth-service/user/send-ulp-mobile-otp
 * Sends OTP to lender's registered mobile.
 */
export async function sendOxyloansUlpMobileOtp({ lenderId, lenderName, mobileNumber }) {
  const userId = getUserId();
  return post('/auth-service/user/send-ulp-mobile-otp', { lenderId, lenderName, mobileNumber, templateName: 'OXYBRICKS', userId });
}

/**
 * POST /auth-service/user/verify-ulp-otp
 * Verifies mobile OTP.
 */
export async function verifyOxyloansUlpMobileOtp({ mobileNumber, mobileOtp, otpSession }) {
  const userId = getUserId();
  return post('/auth-service/user/verify-ulp-otp', { mobileNumber, mobileOtp, otpSession, userId });
}

/**
 * POST /auth-service/auth/sendUlpEmailOtp
 * Sends OTP to lender's registered email.
 */
export async function sendOxyloansUlpEmailOtp(email,lenderId) {
  if (!email || !/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(email)) {
    throw new Error('Invalid email address');
  }
  const userId = getUserId();
  return post('/auth-service/auth/sendUlpEmailOtp', { email,lenderId,userId });
}

/**
 * POST /auth-service/auth/verifyUlpEmailOtp
 * Verifies email OTP.
 */
export async function verifyOxyloansUlpEmailOtp({ emailOtp, emailOtpSession, salt,lenderId }) {
  const userId = getUserId();
  return post('/auth-service/auth/verifyUlpEmailOtp', { emailOtp, emailOtpSession, salt, userId,lenderId });
}

/**
 * POST https://fintech.oxyloans.com/oxyloans/v1/user/external/{lenderId}/listOfDealsInformationToLenderUlp
 * Header: encryptedData
 * Returns list of participated deals for the lender.
 */
// amazonq-ignore-next-line
export async function getOxyloansLenderDeals(lenderId, encryptedData) {
  if (!/^\d+$/.test(lenderId)) throw new Error('Invalid lenderId');
  const res = await fetch(`${FINTECH_BASE}/oxyloans/v1/user/external/${lenderId}/listOfDealsInformationToLenderUlp`, {
    method: 'POST',
    body: JSON.stringify({ pageNo: 1, pageSize: 500 }),
    headers: { 'Content-Type': 'application/json', 'X-Api-Key': encryptedData },
  });
  if (!res.ok) throw new Error(`Lender deals failed: ${res.status}`);
  return res.json();
}

// ═════════════════════════════════════════════════════════════════════════════
// GOLD RATE
// ═════════════════════════════════════════════════════════════════════════════

export async function GoldRate(){
  return get('/user-service/gold_daily-update');
}

// ═════════════════════════════════════════════════════════════════════════════
// INTEREST STATEMENT
// ═════════════════════════════════════════════════════════════════════════════

/**
 * GET /api/oxybrick-service/userViewInterestStatement/{userId}/{dealId}
 * Returns the full interest statement for a participation, including first-month
 * breakup via `updationParticiInterestStatement` on the first row.
 */
export async function getUserViewInterestStatement(dealId, requestedUserId) {
  // amazonq-ignore-next-line
  const userId = requestedUserId ?? getUserId();
  return get(`/oxybrick-service/userViewInterestStatement/${userId}/${dealId}`);
}

/**
 * POST /oxybrick-service/userWithdrawalReturned
 * Body: { dealId, userId, withdrawalAmount }
 */
export async function userWithdrawalReturned({ dealId, withdrawalAmount }) {
  const userId = getUserId();
  return post('/oxybrick-service/userWithdrawalReturned', {
    dealId,
    userId,
    withdrawalAmount,
  });
}

/**
 * GET /oxybrick-service/getUserWithdrawalRequests/{userId}
 * Returns { principalWithdrawalList: [...], withdrawalInterestList: [...] }
 */
export async function getUserWithdrawalRequests() {
  const userId = getUserId();
  return get(`/oxybrick-service/getUserWithdrawalRequests/${userId}`);
}


// ══════════════════════════════════════════════════════════════════════════════
// CLOSED DEALS
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /oxybrick-service/getClosedDeals/{userId}?pageIndex=0&pageSize=10
 * Returns paginated list of closed deals for the logged-in user.
 */
export async function getClosedDeals({ pageIndex = 0, pageSize = 10 } = {}) {
  const userId = getUserId();
  return get(
    `/oxybrick-service/getClosedDeals/${userId}?pageIndex=${pageIndex}&pageSize=${pageSize}`
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// COLLECTED AGENT
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /oxybrick-service/getCollectedUserGoldStatus/{collectedId}
 * Returns participations assigned to this collected agent.
 */
export async function getAssignedParticipations(collectedId) {
  return get(`/oxybrick-service/getCollectedUserGoldStatus/${collectedId}`);
}

/**
 * POST /upload-service/uploadRealGoldCollectedImage
 * Uploads a collected image. Uses multipart/form-data.
 * Query params: dealId, participationId, userId, collectedId
 * FormData field: file (the image)
 */
export async function uploadRealGoldCollectedImage({ dealId, participationId, userId, collectedId, file }) {
  const formData = new FormData();
  formData.append('file', file);
  return post(
    `/upload-service/uploadRealGoldCollectedImage?dealId=${dealId}&participationId=${participationId}&userId=${userId}&collectedId=${collectedId}`,
    formData
  );
}

/**
 * PATCH /oxybrick-service/updateRealGoldStatus
 */
export async function updateRealGoldStatus(payload) {
  return patch('/oxybrick-service/updateRealGoldStatus', payload);
}

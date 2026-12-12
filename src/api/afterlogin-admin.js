/**
 * api/afterlogin-admin.js
 * All admin API calls — real endpoints, no dummy data.
 */

import { get, post, patch, del } from './client';

// ══════════════════════════════════════════════════════════════════════════════
// MEMBER APPROVALS
// ══════════════════════════════════════════════════════════════════════════════

export async function getPendingApprovals() {
  return get('/admin-service/approvals/pending');
}

export async function approveRequest(id) {
  return post(`/admin-service/approvals/${id}/approve`, {});
}

export async function rejectRequest(id, reason = '') {
  return post(`/admin-service/approvals/${id}/reject`, { reason });
}

export async function getAllUsers() {
  return get('/admin-service/users');
}

// ══════════════════════════════════════════════════════════════════════════════
// WALLET APPROVALS
// ══════════════════════════════════════════════════════════════════════════════

export async function getWalletSlips() {
  return get('/oxybrick-service/cashfree/getAllUtrDetails');
}

export async function approveWalletSlip({ utrNumber, transactionAmount, transactionDate, approvedBy, comments }) {
  return patch('/oxybrick-service/cashfree/utrApprovedAndRejectedByAdmin', {
    utrNumber, transactionAmount, transactionDate,
    approvedBy, comments, walletStatus: 'APPROVED',
  });
}

export async function rejectWalletSlip({ utrNumber, transactionAmount, transactionDate, approvedBy, comments }) {
  return patch('/oxybrick-service/cashfree/utrApprovedAndRejectedByAdmin', {
    utrNumber, transactionAmount, transactionDate,
    approvedBy, comments, walletStatus: 'REJECTED',
  });
}

export async function getAdminWalletWithdrawalRequests() {
  return get('/oxybrick-service/getAllShowingToAdminWalletWithdrawal');
}

export async function getAdminInitiatedWithdrawalRequests() {
  return get('/oxybrick-service/getAdminInitiatedWithdrawalRequests');
}

export async function approveOrRejectDealWithdrawal({ action, remarks, withdrawalId }) {
  return patch('/oxybrick-service/adminApproveOrRejectDealWithdrawal', {
    action,
    remarks,
    withdrawalId,
  });
}

export async function generateWithdrawalFile({ fileType, withdrawalId }) {
  return post('/oxybrick-service/fileGenerationWithdrawal', { fileType, withdrawalId });
}

export async function getApprovedWithdrawalUsersForFile({ fileType, withdrawalId }) {
  return get(`/oxybrick-service/getApprovedWithdrawalUsersForFile?fileType=${encodeURIComponent(fileType)}&withdrawalId=${encodeURIComponent(withdrawalId)}`);
}

export async function updateWithdrawalPaidDate({ fileType, paidDate, withdrawalId }) {
  return patch('/oxybrick-service/updateWithdrawalPaidDate', {
    fileType,
    paidDate,
    withdrawalId,
  });
}

export async function updateAdminWalletWithdrawalStatus({ id, walletStatus }) {
  const today = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"
  return patch('/oxybrick-service/adminAprroveWithdrawal', {
    id,
    sheetGeneratedDate: today,
    walletWithdrawalStatus: walletStatus,
  });
}

// ══════════════════════════════════════════════════════════════════════════════
// DEALS  (SD Lots / Global Deals)
// Enums:
//   dealSubType  : STUDENT
//   dealType     : NORMAL | TEST
//   globalDealType: SDLOT | GOLD | REALGOLD
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /oxybrick-service/getRunningAndClosedDeals/{type}
 * type: running | closed | test
 */
export async function getRunningClosedDeals(type = 'running') {
  return get(`/oxybrick-service/getRunningAndClosedDeals/${type}`);
}

/**
 * GET /oxybrick-service/getDealParticipantsData/{dealId}
 */
export async function getDealParticipants(dealId) {
  return get(`/oxybrick-service/getDealParticipantsData/${dealId}`);
}

/**
 * GET /oxybrick-service/getDealsBasedOnDealType/{dealType}
 */
export async function getAdminDeals(dealType = 'NORMAL', globalDealType) {
  return get(`/oxybrick-service/getDealsBasedOnDealType/${dealType}/${globalDealType}`);
}

/**
 * GET /oxybrick-service/getDealsByStatusType/{statusType}
 * statusType: NOTACHIEVED | CLOSED
 * Returns deals filtered by their achievement/closure status.
 */
export async function getDealsByStatusType(statusType = 'NOTACHIEVED') {
  return get(`/oxybrick-service/getDealsByStatusType/${statusType}`);
}

/**
 * PATCH /oxybrick-service/createGlobalDeal
 * Used for BOTH create and update.
 * Body: {
 *   dealAmount, dealName, dealSubType, dealType, duration,
 *   emiEndDate, fundsAcceptanceEndDate, fundsAcceptanceStartDate,
 *   globalDealType, halfInterest, loanActiveDate,
 *   maxParticipation, minimumParticipation,
 *   monthlyInterest, quartelyInterest, yearlyInterest,
 *   id (optional — include for update)
 * }
 */
export async function createOrUpdateDeal(dealData) {
  return patch('/oxybrick-service/createGlobalDeal', dealData);
}

export async function deleteDeal(id) {
  return del(`/oxybrick-service/deleteDeal/${id}`);
}

// ══════════════════════════════════════════════════════════════════════════════
// OXYLOANS
// ══════════════════════════════════════════════════════════════════════════════

export async function getAdminOxyLoansDeals() {
  return get('/admin-service/oxyloans/deals');
}

// ══════════════════════════════════════════════════════════════════════════════
// OXYLOANS — FAMILY MANAGEMENT (admin support)
// These endpoints let admins look up which member is the Head of Family so they
// can route and resolve support queries raised by any family member on OxyLoans.
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /admin-service/oxyloans/family-groups
 * Returns all OxyLoans family groups with their members and the current Head.
 * Response: [{
 *   groupId: string,
 *   headOfFamily: { id, name, lrId, phone, email },
 *   members: [{ id, name, lrId, relation, phone, email, status }],
 *   totalMembers: number,
 *   createdAt: string,
 * }]
 */
export async function getAdminOxyLoansFamilyGroups() {
  return get('/admin-service/oxyloans/family-groups');
}

/**
 * GET /admin-service/oxyloans/family-groups/user/{userId}
 * Look up the family group for a specific user — returns the Head of Family
 * contact so support staff can reach them when a member raises a query.
 * Response: { groupId, headOfFamily: { id, name, lrId, phone, email }, members: [...] }
 */
export async function getAdminFamilyGroupByUser(userId) {
  return get(`/admin-service/oxyloans/family-groups/user/${userId}`);
}

/**
 * POST /admin-service/oxyloans/family/set-head
 * Admin override: set a different member as Head of Family for a group.
 * Body: { groupId, memberId, reason }
 */
export async function adminSetHeadOfFamily({ groupId, memberId, reason = '' }) {
  return post('/admin-service/oxyloans/family/set-head', { groupId, memberId, reason });
}

/**
 * POST /admin-service/oxyloans/family/remove-member
 * Admin override: remove a member from a family group (e.g. for compliance).
 * Body: { groupId, memberId, reason }
 */
export async function adminRemoveFamilyMember({ groupId, memberId, reason = '' }) {
  return post('/admin-service/oxyloans/family/remove-member', { groupId, memberId, reason });
}

// ══════════════════════════════════════════════════════════════════════════════
// OFFLINE PAYMENTS
// ══════════════════════════════════════════════════════════════════════════════

export async function getAdminOfflinePayments() {
  return get('/admin-service/offline/payments');
}

export async function updateOfflinePayment(id, updates) {
  return patch(`/admin-service/offline/payments/${id}`, updates);
}

// ══════════════════════════════════════════════════════════════════════════════
// PROPERTIES
// ══════════════════════════════════════════════════════════════════════════════

export async function getAdminProperties() {
  return get('/admin-service/properties');
}

// ══════════════════════════════════════════════════════════════════════════════
// BANK ACCOUNTS
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /oxybrick-service/cashfree/getAdminBankDetailsInfo
 */
export async function getAdminBankDetails() {
  return get('/oxybrick-service/cashfree/getAdminBankDetailsInfo');
}

/**
 * POST /oxybrick-service/cashfree/saveBankDetailsByAdmin
 * Body: { accountAddDate, accountNumber, accountType, addBy, bankName, branch, ifscCode, companyName }
 */
export async function saveBankDetails({ accountAddDate, accountNumber, accountType, addBy, bankName, branch, ifscCode, companyName }) {
  return post('/oxybrick-service/cashfree/saveBankDetailsByAdmin', {
    accountAddDate, accountNumber, accountType, addBy, bankName, branch, ifscCode,
    companyName: companyName ?? '',
  });
}

// ══════════════════════════════════════════════════════════════════════════════
// SUPPORT TICKETS
// ══════════════════════════════════════════════════════════════════════════════

export async function getSupportTickets() {
  return get('/admin-service/support/tickets');
}

export async function replyToTicket(id, message) {
  return post(`/admin-service/support/tickets/${id}/reply`, { message });
}

export async function updateTicketStatus(id, status) {
  return patch(`/admin-service/support/tickets/${id}`, { status });
}

// ══════════════════════════════════════════════════════════════════════════════
// USER NAME LOOKUP
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /student-service/user/profile?id={userId}
 * Fetch name for a single userId.
 */
export async function getUserNameById(userId) {
  const data = await get(`/student-service/user/profile?id=${userId}`);
  const first = data?.firstName ?? data?.name ?? '';
  const last  = data?.lastName  ?? '';
  return (first + ' ' + last).trim() || userId;
}

/**
 * Fetch names for multiple comma-separated or array of userIds.
 * Returns: [{ id, name }]
 */
export async function getUserNamesByIds(ids) {
  const list = (Array.isArray(ids) ? ids : String(ids).split(','))
    .map(s => s.trim()).filter(Boolean);
  const results = await Promise.allSettled(list.map(id => getUserNameById(id)));
  return list.map((id, i) => ({
    id,
    name: results[i].status === 'fulfilled' ? results[i].value : 'Not found',
    error: results[i].status === 'rejected',
  }));
}



export async function getPlatformStats() {
  return get('/admin-service/stats/platform');
}

// ══════════════════════════════════════════════════════════════════════════════
// FUNDS RAISED (OxyBrick Deal & Wallet Info)
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /oxybrick-service/getAllDealAndWalletInfo
 * Returns: {
 *   noOfParticipation: number,
 *   noOfActiveDeals: number,
 *   noOfRegisteredUsers: number | null,
 *   migratedAmount: number,
 *   systemAmount: number,
 *   totalParticipatedAmount: number | null,
 *   totalWalletAmount: number,
 *   unUsedWalletAmount: number | null
 * }
 */
export async function getAllDealAndWalletInfo() {
  return get('/oxybrick-service/getAllDealAndWalletInfo');
}

// ══════════════════════════════════════════════════════════════════════════════
// TOP PARTICIPATION LENDERS (OxyBrick)
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /oxybrick-service/topParticipationLenders
 * Returns: Array of {
 *   participationAmount: number,
 *   totalParticipationCount: number,
 *   name: string,
 *   userId: string
 * }
 */
export async function getTopParticipationLenders() {
  return get('/oxybrick-service/topParticipationLenders');
}

// ══════════════════════════════════════════════════════════════════════════════
// TOTAL USERS
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /auth-service/user/registered-users1
 * Params: pageIndex, pageSize, sortBy, sortOrder, status
 */
export async function getRegisteredUsers({ pageIndex = 0, pageSize = 20, sortBy = 'id', sortOrder = 'DESC', status = 'live' } = {}) {
  return get(`/auth-service/user/registered-users1?pageIndex=${pageIndex}&pageSize=${pageSize}&sortBy=${sortBy}&sortOrder=${sortOrder}&status=${status}`);
}

/**
 * POST /oxybrick-service/getUserInfoBySource
 * Body: { email, mobileNumber, userName }
 */
export async function searchUserByInfo({ email = null, mobileNumber = null, userName = null } = {}) {
  return post('/oxybrick-service/getUserInfoBySource', { email, mobileNumber, userName });
}

// ══════════════════════════════════════════════════════════════════════════════
// MIGRATED USERS
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /oxybrick-service/getAllMigratedUsersData
 */
export async function getAllMigratedUsers() {
  return get('/oxybrick-service/getAllMigratedUsersData');
}

/**
 * POST /oxybrick-service/migrateApprovedAndRejection
 * Body: { approvedBy, migrationStatus, userId }
 */
export async function approveMigratedUser(userId, approvedBy = '', migrationStatus = 'APPROVED', id) {
  return post('/oxybrick-service/migrateApprovedAndRejection', {
    approvedBy:      approvedBy.toUpperCase(),
    migrationStatus,
    userId,
    id
  });
}

/**
 * POST /oxybrick-service/adminGetMigratedUserInfo
 * Body: { lenderName, password }
 */
export async function adminGetMigratedUserInfo({ lenderName, password = null, lenderId = null, dealName = null } = {}) {
  return post('/oxybrick-service/adminGetMigratedUserInfo', {
    lenderName,
    password,
    lenderId,
    dealName
  });
}

/**
 * PATCH /oxybrick-service/updateMigratedUsersDataByAdmin
 * Body: { id, interestDate, lenderId, lenderName, participationDate, password, roi }
 */
export async function updateMigratedUsersDataByAdmin(payload) {
  return patch('/oxybrick-service/updateMigratedUsersDataByAdmin', payload);
}

// ══════════════════════════════════════════════════════════════════════════════
// SD LOT INTEREST PAYOUTS
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /oxybrick-service/interestBreakUpByDeal?dealId={dealId}
 */
export async function getInterestBreakUpByDeal(dealId) {
  return get(`/oxybrick-service/interestBreakUpByDeal?dealId=${encodeURIComponent(dealId)}`);
}

/**
 * PATCH /oxybrick-service/interestApprovals
 * Body: { dealId, sheetGeneratedDate, usersDealsBasedInterestInfoDto }
 */
export async function submitInterestApprovals(payload) {
  return patch('/oxybrick-service/interestApprovals', payload);
}

/**
 * PATCH /api/oxybrick-service/updateLenderInterestPayments
 * Body: {
 *   actualInterestDate,
 *   dealId,
 *   paidDate,
 *   sheetGeneratedDate,
 *   usersDealsBasedInterestInfoDto: [{ days, interestAmount, userId }]
 * }
 */
export async function updateLenderInterestPayments(payload) {
  return patch('/oxybrick-service/updateLenderInterestPayments', payload);
}

/**
 * GET /oxybrick-service/generateAllDealsInterestSheet?sheetGeneratedDate=DD%2FMM%2FYYYY
 * sheetGeneratedDate must be in DD/MM/YYYY format (URL-encoded).
 */
export async function generateAllDealsInterestSheet(sheetGeneratedDate) {
  return get(
    `/oxybrick-service/generateAllDealsInterestSheet?sheetGeneratedDate=${encodeURIComponent(sheetGeneratedDate)}`,
    { responseType: 'blob' }
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// GOLD DEAL INTEREST PAYOUTS
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /oxybrick-service/allLoanActiveDeals/{monthName}/{year}/{startDate}/{endDate}
 * Fetches Gold deals (globalDealType=GOLD) active in the selected period.
 * Uses the same route as SD Lot but filters by globalDealType on the client.
 */
export async function getGoldAdminInterestDeals({ monthName, year, startDate, endDate }) {
  const month = encodeURIComponent(String(monthName ?? '').trim());
  const y = encodeURIComponent(String(year ?? '').trim());
  const sd = encodeURIComponent(String(startDate ?? '').trim());
  const ed = encodeURIComponent(String(endDate ?? '').trim());
  return get(`/oxybrick-service/allLoanActiveDeals/${month}/${y}/${sd}/${ed}`);
}

/**
 * GET /oxybrick-service/interestBreakUpByDeal?dealId={dealId}
 * Lender-level interest breakup for a Gold deal — same endpoint as SD Lot.
 */
export async function getGoldInterestBreakUpByDeal(dealId) {
  return get(`/oxybrick-service/interestBreakUpByDeal?dealId=${encodeURIComponent(dealId)}`);
}

/**
 * PATCH /oxybrick-service/interestApprovals
 * Generate interest approval sheet for a Gold deal — same endpoint as SD Lot.
 * Body: { dealId, sheetGeneratedDate, usersDealsBasedInterestInfoDto }
 */
export async function submitGoldInterestApprovals(payload) {
  return patch('/oxybrick-service/interestApprovals', payload);
}

/**
 * PATCH /oxybrick-service/updateLenderInterestPayments
 * Mark Gold deal lenders as paid — same endpoint as SD Lot.
 * Body: { actualInterestDate, dealId, paidDate, sheetGeneratedDate, usersDealsBasedInterestInfoDto }
 */
export async function updateGoldLenderInterestPayments(payload) {
  return patch('/oxybrick-service/updateLenderInterestPayments', payload);
}

// ══════════════════════════════════════════════════════════════════════════════
// ASSET DEAL INTEREST PAYOUTS
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /oxybrick-service/allLoanActiveDeals/{monthName}/{year}/{startDate}/{endDate}
 * Fetches Asset deals (globalDealType=REALGOLD) active in the selected period.
 * Uses the same route as SD Lot but filters by globalDealType on the client.
 */
export async function getAssetAdminInterestDeals({ monthName, year, startDate, endDate }) {
  const month = encodeURIComponent(String(monthName ?? '').trim());
  const y = encodeURIComponent(String(year ?? '').trim());
  const sd = encodeURIComponent(String(startDate ?? '').trim());
  const ed = encodeURIComponent(String(endDate ?? '').trim());
  return get(`/oxybrick-service/allLoanActiveDeals/${month}/${y}/${sd}/${ed}`);
}

/**
 * GET /oxybrick-service/interestBreakUpByDeal?dealId={dealId}
 * Lender-level interest breakup for an Asset deal — same endpoint as SD Lot.
 */
export async function getAssetInterestBreakUpByDeal(dealId) {
  return get(`/oxybrick-service/interestBreakUpByDeal?dealId=${encodeURIComponent(dealId)}`);
}

/**
 * PATCH /oxybrick-service/interestApprovals
 * Generate interest approval sheet for an Asset deal — same endpoint as SD Lot.
 * Body: { dealId, sheetGeneratedDate, usersDealsBasedInterestInfoDto }
 */
export async function submitAssetInterestApprovals(payload) {
  return patch('/oxybrick-service/interestApprovals', payload);
}

/**
 * PATCH /oxybrick-service/updateLenderInterestPayments
 * Mark Asset deal lenders as paid — same endpoint as SD Lot.
 * Body: { actualInterestDate, dealId, paidDate, sheetGeneratedDate, usersDealsBasedInterestInfoDto }
 */
export async function updateAssetLenderInterestPayments(payload) {
  return patch('/oxybrick-service/updateLenderInterestPayments', payload);
}

// ══════════════════════════════════════════════════════════════════════════════
// ADMIN FY DATA (Interest/Principal)
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /oxybrick-service/getAdminFyData?startDate={yyyy-mm-dd}&endDate={yyyy-mm-dd}
 * Returns monthly lending and paid interest data for a financial year.
 * Example response:
 * [
 *   { "totalPaidInterestAmount": 0, "totalLendingAmount": 2324000, "year": "2026", "monthName": "april" },
 *   ...
 * ]
 */
export async function getAdminFyData(startDate, endDate) {
  return get(`/oxybrick-service/getAdminFyData?startDate=${startDate}&endDate=${endDate}`);
}

// ══════════════════════════════════════════════════════════════════════════════
// ASSET BASED INFO
// ══════════════════════════════════════════════════════════════════════════════

/**
 * PATCH /oxybrick-service/saveAssetBasedInfo
 */
export async function saveAssetBasedInfo(payload) {
  return patch('/oxybrick-service/saveAssetBasedInfo', payload);
}

/**
 * GET /oxybrick-service/getAllLoadAssetDetails
 */
export async function getAllLoadAssetDetails() {
  return get('/oxybrick-service/getAllLoadAssetDetails');
}

/**
 * POST /upload-service/adminUplaodSaleDeedDocuments?fileType=saledeed&assetId={assetId}
 */
export async function uploadSaleDeedDocument({ assetId, file }) {
  const formData = new FormData();
  formData.append('file', file);

  return post(
    `/upload-service/adminUplaodSaleDeedDocuments?fileType=saledeed&assetId=${encodeURIComponent(assetId)}`,
    formData
  );
}

/**
 * POST /upload-service/fractionalAssetMultipleUploads
 */
export async function uploadFractionalAssetFile({ file, assetId, fileType }) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('assetId', assetId);
  formData.append('fileType', fileType);

  return post('/upload-service/fractionalAssetMultipleUploads', formData);
}


// ══════════════════════════════════════════════════════════════════════════════
// BORROWERS
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /oxybrick-service/gtAllBorrowerAssetInfo
 * Returns list of all borrowers.
 */
export async function getAllBorrowers() {
  return get('/oxybrick-service/gtAllBorrowerAssetInfo');
}

/**
 * PATCH /oxybrick-service/saveBorrowerAssetDetails
 * Create or update a borrower.
 * Body: { id, borrowerName, projectName, panNumber, phoneNumber, address }
 */
export async function saveBorrower(payload) {
  return patch('/oxybrick-service/saveBorrowerAssetDetails', payload);
}

/**
 * GET /oxybrick-service/getPartiallyClosedDeals
 * Returns deals where principal has been partially returned.
 * Response: {
 *   listType: "PARTIALLY_CLOSED",
 *   dealsCount: number,
 *   deals: [{ dealId, dealNumber, dealName, dealAmount, globalDealType, dealStatus,
 *             dealType, totalUsers, paidUsers, pendingUsers,
 *             totalParticipationAmount, principalReturnedAmount,
 *             paidUsersInfo: [{ userId, userName, mobileNumber,
 *                               principalAmount, paidDate, accountNumber, ifsc }] }]
 * }
 */
export async function getPartiallyClosedDeals() {
  return get('/oxybrick-service/getPartiallyClosedDeals');
}

/**
 * POST /oxybrick-service/principalReturned
 * Body: {
 *   dealId: string,
 *   userPrincipalRequest: [{ principalReturnedAmount: number, userId: string }]
 * }
 */
export async function returnPrincipal(payload) {
  return post('/oxybrick-service/principalReturned', payload);
}

/**
 * POST /oxybrick-service/offlineDealsPrincipalReturned
 * Body: {
 *   dealName: string,
 *   offlineReturnedDto: [{ lenderId: string, returnedPrincipalAmount: number }]
 * }
 */
export async function offlineDealsPrincipalReturned({ dealName, offlineReturnedDto }) {
  return post('/oxybrick-service/offlineDealsPrincipalReturned', { dealName, offlineReturnedDto });
}

/**
 * GET /oxybrick-service/getPrincipalInterestInitiatedUsers
 * Params: dealId, fileType (principal | principalinterest)
 */
export async function getPrincipalInterestInitiatedUsers(dealId, fileType) {
  return get(`/oxybrick-service/getPrincipalInterestInitiatedUsers?dealId=${dealId}&fileType=${fileType}`);
}

/**
 * POST /oxybrick-service/fileGenerationPriInterest
 * Body: { dealId, fileType, getPrinciInterestUsers }
 * Returns: blob (Excel sheet)
 */
export async function downloadPrincipalInterestExcel(payload) {
  return post('/oxybrick-service/fileGenerationPriInterest', payload, {
    responseType: 'blob',
  });
}

/**
 * GET /oxybrick-service/getRealGoldParticipations/{dealId}
 * Returns real gold participations for a deal.
 */
export async function getRealGoldParticipations(dealId) {
  return get(`/oxybrick-service/getRealGoldParticipations/${dealId}`);
}

/**
 * GET /auth-service/auth/collectedUsers
 * Returns list of users with COLLECTED role.
 */
export async function getCollectedUsers() {
  return get('/auth-service/auth/collectedUsers');
}

/**
 * POST /oxybrick-service/assignRealGoldPilot
 * Assigns a collected-role user to a real gold participation.
 */
export async function assignRealGoldPilot(payload) {
  return post('/oxybrick-service/assignRealGoldPilot', payload);
  // payload: { assignedBy, collectedId, dealId, participationId, userId }
}

/**
 * PATCH /oxybrick-service/updateRealGoldStatus
 * Updates the goldStatus of a real gold participation.
 * payload: { collectedId, comments, dealId, goldCollectedDate, goldStatus, participationId, userId }
 */
export async function updateRealGoldStatus(payload) {
  return patch('/oxybrick-service/updateRealGoldStatus', payload);
}

/**
 * PATCH /oxybrick-service/dealClosedManually?dealI={dealId}
 * Close / de-activate a deal manually.
 */
export async function closeDealManually(dealId) {
  return patch(`/oxybrick-service/dealClosedManually?dealId=${dealId}`, {});
}

/**
 * GET https://fintech.oxyloans.com/oxyloans/v1/user/adminoxyloansDealsStats
 * Returns OxyLoans deal statistics.
 */
export async function getAdminOxyLoansDealsStats() {
  const response = await fetch('https://fintech.oxyloans.com/oxyloans/v1/user/adminoxyloansDealsStats');
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
}

/**
 * GET /oxybrick-service/getInterestFilesByDate?date=DD%2FMM%2FYYYY
 * date param must be in DD/MM/YYYY format (URL-encoded).
 */
export async function getInterestFilesByDate(date) {
  return get(`/oxybrick-service/getInterestFilesByDate?date=${encodeURIComponent(date)}`);
}

/**
 * GET https://fintech.oxyloans.com/oxyloans/v1/user/AdminViewDealsWiseInfo
 * Returns OxyLoans detailed deals-wise information.
 */
export async function getAdminViewDealsWiseInfo() {
  const response = await fetch('https://fintech.oxyloans.com/oxyloans/v1/user/AdminViewDealsWiseInfo');
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
}

// ══════════════════════════════════════════════════════════════════════════════
// MIGRATED DEALS
// ══════════════════════════════════════════════════════════════════════════════

// ══════════════════════════════════════════════════════════════════════════════
// MANUAL USER REGISTRATION (admin)
// ══════════════════════════════════════════════════════════════════════════════

/**
 * POST /auth-service/auth/sign-up  (admin-initiated, registrationBy = 'ADMIN')
 * No OTP required — random 6-digit OTP and UUID session generated client-side.
 */
export async function adminRegisterUser({ firstName, lastName, email, gender, mobileNumber, password, referId }) {
  const randomOtp     = String(Math.floor(100000 + Math.random() * 900000));
  const randomSession = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });

  return post('/auth-service/auth/sign-up', {
    alternativeMobile: mobileNumber,
    email,
    firstName,
    gender,
    lastName,
    middleName:     '',
    mobileOtp:      randomOtp,
    otpSession:     randomSession,
    mobileNumber,
    password,
    profileImage:   '',
    proofNumber:    '',
    proofPath:      '',
    roleId:         'bb261c45-f169-445d-a08f-eb47d9080aa0',
    refferId:       referId ?? '',
    registrationBy: 'admin',
  });
}

/**
 * PATCH /auth-service/auth/updateEmailAndMobileNumber
 * Identify the user via query params (old values), update via request body (new values).
 *
 * Query params: oldEmail, oldMobileNumber  — at least one required
 * Body:         { email, mobileNumber, testUser } — new values to set
 */
export async function updateEmailAndMobileNumber({ oldEmail, oldMobileNumber, newEmail, newMobileNumber, testUser = false } = {}) {
  const params = new URLSearchParams();
  if (oldEmail)        params.set('email',        oldEmail);
  if (oldMobileNumber) params.set('mobileNumber', oldMobileNumber);

  const query = params.toString() ? `?${params.toString()}` : '';

  return patch(`/auth-service/auth/updateEmailAndMobileNumber${query}`, {
    email:        newEmail        || '',
    mobileNumber: newMobileNumber || '',
    testUser,
  });
}

/**
 * GET /oxybrick-service/listOfMigratedDealsInfo
 * Returns: Array of { dealName: string, roi: number, interestDate: string }
 */
export async function listOfMigratedDealsInfo() {
  return get('/oxybrick-service/listOfMigratedDealsInfo');
}

/**
 * GET /oxybrick-service/getDealBasedParticipationDetails?dealName={dealName}
 * Returns: {
 *   dealName, roi, interestDate,
 *   totalParticipationAmount, principalReturnedAmount, activeParticipationAmount,
 *   lendersList: [{ userId, lenderId, userName, mobileNumber, email,
 *                   totalParticipationAmount, returnedAmount, currentAmount }]
 * }
 */
export async function getDealBasedParticipationDetails(dealName) {
  return get(`/oxybrick-service/getDealBasedParticipationDetails?dealName=${encodeURIComponent(dealName)}`);
}

/**
 * GET /oxybrick-service/offlinePrincipalAndInterestInfo?dealName={dealName}
 * Returns: Array of {
 *   id, userId, principalAmount, userName, accNo, bankName,
 *   princInterestAmount, diferenceDays, ifsc, lenderId, initiatedDate
 * }
 */
export async function getOfflinePrincipalAndInterestInfo(dealName) {
  return get(`/oxybrick-service/offlinePrincipalAndInterestInfo?dealName=${encodeURIComponent(dealName)}`);
}

/**
 * PATCH /oxybrick-service/updateOfflineDealPrincipalStatus
 * Body: {
 *   dealName: string,
 *   paidDate: string (yyyy-mm-dd),
 *   principalReturnedUsers: [{
 *     diferenceDays: number,
 *     id: string,
 *     ifsc: string,
 *     lenderId: string,
 *     princInterestAmount: number,
 *     principalAmount: number
 *   }]
 * }
 */
export async function updateOfflineDealPrincipalStatus({ dealName, paidDate, principalReturnedUsers }) {
  return patch('/oxybrick-service/updateOfflineDealPrincipalStatus', {
    dealName,
    paidDate,
    principalReturnedUsers,
  });
}





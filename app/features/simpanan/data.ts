export const APPROVAL_SIMPANAN_PENDING_KEY = "approval-simpanan-pending";
export const SIMPANAN_MUTASI_MEMBER_KEY = "simpanan-mutasi-member";
export const SIMPANAN_MUTASI_MEMBERS_KEY = "simpanan-mutasi-members";

export function getSaldoSimpananKey(userId: number) {
  return `simpanan-saldo-${userId}`;
}

export function getSaldoSimpananModalKey(userId: number) {
  return `simpanan-saldo-modal-${userId}`;
}

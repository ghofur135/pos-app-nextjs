export type UserRole = 'ADMIN' | 'OPERATOR' | 'KASIR';
export type StockMutationType = 'IN' | 'OUT';
export type TransactionStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';

export const USER_ROLES: UserRole[] = ['ADMIN', 'OPERATOR', 'KASIR'];
export const STOCK_MUTATION_TYPES: StockMutationType[] = ['IN', 'OUT'];
export const TRANSACTION_STATUSES: TransactionStatus[] = ['PENDING', 'COMPLETED', 'CANCELLED'];

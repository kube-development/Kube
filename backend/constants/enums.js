const Role = Object.freeze({
  ADMIN: 'ADMIN',
  CLERK: 'CLERK'
});

const ItemStatus = Object.freeze({
  IN_STOCK: 'IN_STOCK',
  DISPATCHED: 'DISPATCHED'
});

const TransactionType = Object.freeze({
  INBOUND: 'INBOUND',
  OUTBOUND: 'OUTBOUND'
});

module.exports = { Role, ItemStatus, TransactionType };

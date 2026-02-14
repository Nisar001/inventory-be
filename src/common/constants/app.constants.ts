export const APP_CONSTANTS = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
  MIN_LIMIT: 1,
  PAGINATION_SORT_BY: "createdAt",
  PAGINATION_ORDER: "DESC",
};

export const ROLE_CONSTANTS = {
  ADMIN: "admin",
  MANAGER: "manager",
  SUPERVISOR: "supervisor",
  USER: "user",
  VIEWER: "viewer",
  GUEST: "guest",
};

export const PERMISSION_CONSTANTS = {
  // Auth
  AUTH_LOGIN: "auth:login",
  AUTH_REGISTER: "auth:register",
  AUTH_LOGOUT: "auth:logout",
  AUTH_REFRESH: "auth:refresh",

  // Users
  USER_CREATE: "user:create",
  USER_READ: "user:read",
  USER_UPDATE: "user:update",
  USER_DELETE: "user:delete",

  // Products
  PRODUCT_CREATE: "product:create",
  PRODUCT_READ: "product:read",
  PRODUCT_UPDATE: "product:update",
  PRODUCT_DELETE: "product:delete",

  // Inventory
  INVENTORY_READ: "inventory:read",
  INVENTORY_UPDATE: "inventory:update",

  // Sales
  SALES_CREATE: "sales:create",
  SALES_READ: "sales:read",
  SALES_UPDATE: "sales:update",
  SALES_DELETE: "sales:delete",

  // Purchases
  PURCHASE_CREATE: "purchase:create",
  PURCHASE_READ: "purchase:read",
  PURCHASE_UPDATE: "purchase:update",
  PURCHASE_DELETE: "purchase:delete",

  // Reports
  REPORT_READ: "report:read",

  // Settings
  SETTING_UPDATE: "setting:update",
};

export const HTTP_STATUS_CODES = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
};

export const STOCK_UNIT = {
  PIECE: "piece",
  DOZEN: "dozen",
  PACKET: "packet",
  BOX: "box",
  CARTON: "carton",
  KG: "kg",
  LITER: "liter",
};

export const TRANSACTION_TYPE = {
  PURCHASE: "purchase",
  SALES: "sales",
  RETURN: "return",
  ADJUSTMENT: "adjustment",
  TRANSFER: "transfer",
  DAMAGE: "damage",
};

export const PAYMENT_STATUS = {
  PENDING: "pending",
  PARTIAL: "partial",
  COMPLETED: "completed",
  FAILED: "failed",
  CANCELLED: "cancelled",
  REFUNDED: "refunded",
};

export const INVOICE_STATUS = {
  DRAFT: "draft",
  ISSUED: "issued",
  SENT: "sent",
  VIEWED: "viewed",
  PARTIALLY_PAID: "partially_paid",
  PAID: "paid",
  OVERDUE: "overdue",
  CANCELLED: "cancelled",
};

export const ORDER_STATUS = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  PROCESSING: "processing",
  SHIPPED: "shipped",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
  RETURNED: "returned",
};

export const PURCHASE_ORDER_STATUS = {
  DRAFT: "draft",
  SENT: "sent",
  CONFIRMED: "confirmed",
  RECEIVED: "received",
  PARTIAL: "partial",
  RETURNED: "returned",
  CANCELLED: "cancelled",
};

export const STOCK_TRANSFER_STATUS = {
  INITIATED: "initiated",
  IN_TRANSIT: "in_transit",
  RECEIVED: "received",
  REJECTED: "rejected",
};

export const ACCOUNT_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  SUSPENDED: "suspended",
  LOCKED: "locked",
};

export const LOG_ACTION = {
  CREATE: "CREATE",
  READ: "READ",
  UPDATE: "UPDATE",
  DELETE: "DELETE",
  LOGIN: "LOGIN",
  LOGOUT: "LOGOUT",
  EXPORT: "EXPORT",
  IMPORT: "IMPORT",
};

export const CouponDiscount = {
  FIXED: 'Fixed',
  PERCENTAGE: 'Percentage',
} as const

export type TypeCouponDiscount = (typeof CouponDiscount)[keyof typeof CouponDiscount]

export const COUPON_CONFIG = {
  CODE_CHARS: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
  DEFAULT_LENGTH: 8,
  MAX_ATTEMPTS: 10
}

export const ViolationType = {
  CONTENT: 'Content',
  BEHAVIOR: 'Behavior',
  PAYMENT: 'Payment',
  ORTHER: 'Other',
} as const

export const ActionTaken = {
  WARNING: 'Warning',
  LOCK: 'Lock',
  SUSPEND: 'Suspend',
  UNLOCK: 'Unlock',
} as const

import { getBackend } from '@shared/api';

export const billingApi = {
  getEntitlement: () => getBackend().billing.getEntitlement(),
  startCheckout: (interval: 'monthly' | 'yearly') => getBackend().billing.startCheckout(interval),
  openPortal: () => getBackend().billing.openPortal(),
};

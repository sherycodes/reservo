export const NOTIFICATIONS_QUEUE = 'notifications';

export const NOTIFICATIONS_QUEUE_OPTIONS = {
  durable: true,
  arguments: {
    'x-queue-type': 'quorum',
    'x-delivery-limit': 5,
  },
};

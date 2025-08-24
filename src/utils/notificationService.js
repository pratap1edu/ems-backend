// Stub notification service for system/email/SMS notifications

exports.sendNotification = async ({
  to,
  subject,
  message,
  type = "system",
}) => {
  // type: 'system', 'email', 'sms'
  // In production, integrate with email/SMS providers (e.g., SendGrid, Twilio)
  console.log(`Notification sent to ${to}: [${type}] ${subject} - ${message}`);
  // Return a promise for async compatibility
  return Promise.resolve();
};

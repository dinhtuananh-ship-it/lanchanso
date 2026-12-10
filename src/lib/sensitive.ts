export function containsSensitive(text: string) {
  return /(?:otp|mật khẩu|password|mã pin)\s*[:=]?\s*\d{4,}|\b\d{12,19}\b/i.test(text);
}

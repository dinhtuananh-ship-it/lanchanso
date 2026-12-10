const groups = [
  { title: "Bất thường cảm xúc", detail: "Lời thúc ép, đe dọa hoặc hứa hẹn lợi ích quá dễ dàng.", pattern: /gấp|khẩn|khóa|phút|trúng|miễn phí|data 5g|việc nhẹ|lương cao|tai nạn|cấp cứu/i },
  { title: "Bất thường yêu cầu", detail: "Yêu cầu thông tin bí mật, cài ứng dụng hoặc chuyển tiền.", pattern: /otp|mật khẩu|đặt cọc|chuyển tiền|phí|đăng nhập|\.apk|cccd|stk/i },
  { title: "Bất thường danh tính", detail: "Tên miền hoặc cách liên lạc có dấu hiệu giả mạo.", pattern: /\.xyz|\.vip|\.tk|\.top|\.click|http:\/\/|bit\.ly|deepfake|mờ nhòe|3 giây/i },
];
export function scanFlags(text: string) {
  return groups.filter((item) => item.pattern.test(text)).map(({ title, detail }) => ({ title, detail }));
}

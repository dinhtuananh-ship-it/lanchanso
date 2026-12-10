import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { LEGACY_SCENARIOS } from "../src/data/legacy-scenarios";

try { process.loadEnvFile(".env"); } catch { /* Environment may be supplied by the host. */ }
const db = new PrismaClient();
const slugs = ["link-gia-qr-doc-hai", "tai-khoan-otp", "lua-dao-tai-chinh", "gia-danh-deepfake", "mua-sam-game"];
const descriptions = [
  "Nhận diện link bình chọn, tên miền giả và mã QR đáng ngờ.",
  "Bảo vệ tài khoản, mật khẩu và mã xác thực OTP.",
  "Phát hiện bẫy cộng tác viên, chuyển khoản và phí đặt cọc.",
  "Ứng phó giả danh giáo viên, người thân và cuộc gọi Deepfake.",
  "An toàn khi giao dịch game, mua sắm và kiểm tra biên lai.",
];
function plain(html: string) { return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(); }
async function main() {
  for (const [i, item] of LEGACY_SCENARIOS.entries()) {
    const topic = await db.topic.upsert({ where: { slug: slugs[i] }, update: { title: item.shortTitle, description: descriptions[i], badgeName: item.badgeName, published: true, sortOrder: i }, create: { slug: slugs[i], title: item.shortTitle, description: descriptions[i], badgeName: item.badgeName, published: true, sortOrder: i } });
    const slug = `bay-${item.id}`;
    const scenario = await db.scenario.upsert({ where: { slug }, update: { topicId: topic.id, title: item.fullTitle, platform: item.platform, senderName: item.senderName, context: plain(item.messageHTML), question: item.question, explanation: item.options.find(o => o.isCorrect)?.analysis ?? "Kiểm chứng qua kênh chính thức.", redFlags: item.options.flatMap(o => o.violatedFlags ?? []).filter((v,i,a)=>a.indexOf(v)===i), lesson: "S – V – P – R: Dừng lại, kiểm chứng, bảo vệ, báo cáo.", published: true }, create: { slug, topicId: topic.id, title: item.fullTitle, platform: item.platform, senderName: item.senderName, context: plain(item.messageHTML), question: item.question, explanation: item.options.find(o => o.isCorrect)?.analysis ?? "Kiểm chứng qua kênh chính thức.", redFlags: item.options.flatMap(o => o.violatedFlags ?? []).filter((v,i,a)=>a.indexOf(v)===i), lesson: "S – V – P – R: Dừng lại, kiểm chứng, bảo vệ, báo cáo.", xp: 20, published: true } });
    if (await db.scenarioOption.count({ where: { scenarioId: scenario.id } }) === 0) {
      await db.scenarioOption.createMany({ data: item.options.map((o,j)=>({ scenarioId: scenario.id, label: o.id, text: o.text, correct: o.isCorrect, feedback: o.analysis ?? o.trapTitle ?? "Hãy kiểm chứng lại.", consequence: o.trapConsequence, sortOrder: j })) });
    }
  }
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password && password.length >= 12) {
    await db.adminUser.upsert({ where: { email }, update: { passwordHash: await hash(password, 12), active: true, role: "SUPER_ADMIN" }, create: { email, passwordHash: await hash(password, 12), name: "Quản trị hệ thống", role: "SUPER_ADMIN" } });
  } else {
    process.stdout.write("Chưa tạo Admin: đặt ADMIN_EMAIL và ADMIN_PASSWORD (ít nhất 12 ký tự).\n");
  }
  process.stdout.write("Đã nhập 5 chuyên đề và 5 tình huống từ HTML gốc.\n");
}
main().finally(() => db.$disconnect());

import { PrismaClient, PostStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const REDIS_POST_BODY = `# Redis là gì? Dùng ở đâu trong backend?

**Redis** (Remote Dictionary Server) là kho lưu trữ **key–value trong RAM**, rất nhanh. Dữ liệu có thể **mất khi restart** (tuỳ cấu hình persistence), nên Redis thường dùng cho thứ *tạm thời* hoặc *đọc nhiều*, không thay thế hoàn toàn Postgres.

## Tại sao dev backend hay gặp Redis?

| Use case | Ý tưởng |
|----------|---------|
| **Cache** | Lưu kết quả query/API (TTL 30s–5 phút), giảm tải DB. |
| **Session** | Lưu session login thay vì cookie lớn hoặc DB mỗi request. |
| **Rate limit** | Đếm số request theo IP/user (sliding window). |
| **Queue / job** | Bull/BullMQ dùng Redis làm hàng đợi (gửi mail, xử lý ảnh). |
| **Pub/Sub** | Realtime thông báo giữa nhiều instance API. |
| **Leaderboard** | Sorted set — điểm số, ranking. |

## Vài lệnh cho người mới

\`\`\`bash
# Docker một dòng
docker run -d -p 6379:6379 redis:7-alpine

# Vào CLI
redis-cli

SET blog:views:123 1 EX 300    # key, value, hết hạn 300 giây
GET blog:views:123
INCR blog:views:123
\`\`\`

## Cache trong blog (ví dụ)

- **Key:** \`posts:list:published\` → JSON danh sách bài (TTL 60s).
- Khi admin **publish / sửa / xóa** bài → **XÓA key** đó (invalidate). Lần đọc sau miss cache → query DB lại → set lại Redis.

Như vậy độc giả đọc list bài **không đập Postgres mỗi request**, mà vẫn **không sợ data cũ** nếu bạn xóa cache đúng lúc.

## Redis vs Postgres (nhớ nhanh)

- **Postgres:** bền, quan hệ, transaction — **nguồn sự thật**.
- **Redis:** nhanh, đơn giản — **tăng tốc / tạm / realtime**.

## Kết

Redis không bắt buộc cho MVP blog, nhưng là bước **hợp lý** khi traffic tăng hoặc bạn muốn **session / rate limit / queue** gọn. Stack kiểu **Nest + Postgres + Redis** rất phổ biến.

---

*Bài mẫu seed — bạn có thể sửa hoặc mở rộng trên Admin.*
`;

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL ?? 'admin@local.dev';
  const password = process.env.SEED_ADMIN_PASSWORD ?? 'admin123';
  const hash = await bcrypt.hash(password, 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: { passwordHash: hash },
    create: {
      email,
      passwordHash: hash,
      role: 'ADMIN',
    },
  });

  const tagNest = await prisma.tag.upsert({
    where: { slug: 'nestjs' },
    update: {},
    create: { name: 'NestJS', slug: 'nestjs' },
  });
  const tagPrisma = await prisma.tag.upsert({
    where: { slug: 'prisma' },
    update: {},
    create: { name: 'Prisma', slug: 'prisma' },
  });
  const tagTs = await prisma.tag.upsert({
    where: { slug: 'typescript' },
    update: {},
    create: { name: 'TypeScript', slug: 'typescript' },
  });
  const tagRedis = await prisma.tag.upsert({
    where: { slug: 'redis' },
    update: {},
    create: { name: 'Redis', slug: 'redis' },
  });
  const tagBackend = await prisma.tag.upsert({
    where: { slug: 'backend' },
    update: {},
    create: { name: 'Backend', slug: 'backend' },
  });

  const now = new Date();

  const p1 = await prisma.post.upsert({
    where: { slug: 'chao-mung-blog' },
    update: {},
    create: {
      title: 'Chào mừng đến blog dev',
      slug: 'chao-mung-blog',
      body: `# Xin chào

Đây là bài **mẫu** sau khi chạy \`prisma db seed\`.

- Postgres + Prisma
- NestJS + JWT

\`\`\`ts
const ok = true;
\`\`\`
`,
      status: PostStatus.PUBLISHED,
      publishedAt: now,
      authorId: user.id,
    },
  });

  const p2 = await prisma.post.upsert({
    where: { slug: 'prisma-postgres-nhanh' },
    update: {},
    create: {
      title: 'Prisma + Postgres — workflow nhanh',
      slug: 'prisma-postgres-nhanh',
      body: `## Migration

1. Sửa \`schema.prisma\`
2. \`npx prisma migrate dev\`
3. \`npx prisma generate\`

Schema type-safe, ít SQL tay hơn.`,
      status: PostStatus.PUBLISHED,
      publishedAt: now,
      authorId: user.id,
    },
  });

  const pRedis = await prisma.post.upsert({
    where: { slug: 'redis-la-gi-backend-cache' },
    update: {
      title: 'Redis là gì? Cache & use case cho backend',
      body: REDIS_POST_BODY,
      status: PostStatus.PUBLISHED,
      publishedAt: now,
    },
    create: {
      title: 'Redis là gì? Cache & use case cho backend',
      slug: 'redis-la-gi-backend-cache',
      body: REDIS_POST_BODY,
      status: PostStatus.PUBLISHED,
      publishedAt: now,
      authorId: user.id,
    },
  });

  await prisma.post.upsert({
    where: { slug: 'bai-nhap-draft' },
    update: {},
    create: {
      title: 'Bài nháp (chưa publish)',
      slug: 'bai-nhap-draft',
      body: 'Nội dung đang viết dở…',
      status: PostStatus.DRAFT,
      publishedAt: null,
      authorId: user.id,
    },
  });

  await prisma.postTag.deleteMany({
    where: { postId: { in: [p1.id, p2.id, pRedis.id] } },
  });
  await prisma.postTag.createMany({
    data: [
      { postId: p1.id, tagId: tagNest.id },
      { postId: p1.id, tagId: tagTs.id },
      { postId: p2.id, tagId: tagPrisma.id },
      { postId: p2.id, tagId: tagTs.id },
      { postId: pRedis.id, tagId: tagRedis.id },
      { postId: pRedis.id, tagId: tagBackend.id },
    ],
    skipDuplicates: true,
  });

  // eslint-disable-next-line no-console
  console.log('Seed OK. Admin:', email, '| password:', password);
  // eslint-disable-next-line no-console
  console.log('Bài Redis (public): /p/redis-la-gi-backend-cache');
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });

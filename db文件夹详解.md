# 📁 db 文件夹完全解读

这个文件夹是你项目的**数据库核心**，包含了所有数据库表的定义和配置。我用最通俗的方式给你讲解！

---

## 🗂️ 文件结构概览

```
src/db/
├── config.ts              # 数据库配置文件（告诉Drizzle怎么连接数据库）
├── index.ts               # 数据库连接入口（获取数据库连接对象）
├── schema.ts              # 主表定义（用户、订单、积分等核心表）
├── schema-video.ts        # 视频生成相关表
├── schema-image.ts        # 图片生成相关表
├── schema-media.ts        # 媒体上传相关表
├── schema-file.ts         # 文件管理相关表
├── schema-subscription.ts # 订阅积分相关表
├── migrations/            # 数据库迁移文件（记录数据库结构变化）
├── schema/                # （可能是额外的schema文件）
└── seeds/                 # 种子数据（初始化测试数据）
```

---

## 📄 逐个文件详解

### 1️⃣ `config.ts` - 数据库配置文件

**作用：** 告诉 Drizzle Kit 工具怎么连接数据库、在哪里生成迁移文件等。

```typescript
export default defineConfig({
  out: "./src/db/migrations",        // 迁移文件保存在哪
  schema: "./src/db/schema.ts",      // 表结构定义文件在哪
  dialect: "postgresql",             // 使用 PostgreSQL 数据库
  dbCredentials: {
    url: process.env.DATABASE_URL!,  // 数据库连接地址（从环境变量读取）
  },
});
```

**通俗解释：**
- 就像给工具一张"地图"，告诉它在哪找数据库、在哪保存生成的文件
- 从 `.env` 文件读取数据库地址（DATABASE_URL）

**你什么时候会用到：**
- 运行 `pnpm db:generate` 时（生成迁移文件）
- 运行 `pnpm db:migrate` 时（同步数据库结构）

---

### 2️⃣ `index.ts` - 数据库连接入口

**作用：** 提供一个函数来获取数据库连接对象。

```typescript
export function db() {
  const databaseUrl = process.env.DATABASE_URL;  // 获取数据库地址
  
  const client = postgres(databaseUrl, {
    max: 10,              // 最多10个连接（连接池）
    idle_timeout: 30,     // 30秒不用就断开
    connect_timeout: 10,  // 10秒连不上就报错
  });
  
  return drizzle({ client });  // 返回Drizzle实例
}
```

**通俗解释：**
- 像开一家餐厅，这个函数就是"前台"，负责管理数据库连接
- 连接池（max: 10）= 准备10个"服务员"，不用每次都重新雇人
- 节省资源，提高性能

**使用方法：**
```typescript
import { db } from '@/db';

// 在任何地方使用数据库
const users = await db().select().from(users);
```

---

### 3️⃣ `schema.ts` - 核心业务表

这是主表定义文件，包含最重要的业务表。

#### 📊 包含的表：

##### 1. **users 表** - 用户信息
```typescript
export const users = pgTable("users", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),  // 自增ID
  uuid: varchar({ length: 255 }).notNull().unique(),       // 唯一标识
  email: varchar({ length: 255 }).notNull(),               // 邮箱
  nickname: varchar({ length: 255 }),                      // 昵称
  avatar_url: varchar({ length: 255 }),                    // 头像URL
  locale: varchar({ length: 50 }),                         // 语言（zh/en）
  created_at: timestamp({ withTimezone: true }),           // 注册时间
  invite_code: varchar({ length: 255 }),                   // 邀请码
  is_affiliate: boolean().default(false),                  // 是否推广员
});
```

**存什么：** 用户的基本信息、登录方式、邀请关系等

---

##### 2. **orders 表** - 订单记录
```typescript
export const orders = pgTable("orders", {
  id: integer().primaryKey(),
  order_no: varchar({ length: 255 }).unique(),       // 订单号
  user_uuid: varchar({ length: 255 }),               // 用户UUID
  amount: integer(),                                  // 金额（分）
  status: varchar({ length: 50 }),                   // pending/paid/failed
  credits: integer(),                                 // 购买的积分
  product_name: varchar({ length: 255 }),            // 产品名称
  stripe_session_id: varchar({ length: 255 }),       // Stripe支付ID
  paid_at: timestamp({ withTimezone: true }),        // 支付时间
});
```

**存什么：** 用户购买积分、订阅的订单记录

---

##### 3. **credits 表** - 积分交易记录
```typescript
export const credits = pgTable("credits", {
  id: integer().primaryKey(),
  trans_no: varchar({ length: 255 }).unique(),       // 交易号
  user_uuid: varchar({ length: 255 }),               // 用户UUID
  trans_type: varchar({ length: 50 }),               // earn/spend/refund
  credits: integer(),                                 // 积分数（正数=获得，负数=消费）
  order_no: varchar({ length: 255 }),                // 关联订单号
  expired_at: timestamp({ withTimezone: true }),     // 过期时间
});
```

**存什么：** 
- 用户获得积分（购买、赠送、推广奖励）
- 用户消费积分（生成视频、图片）
- 类似银行流水账

---

##### 4. **posts 表** - 博客文章
```typescript
export const posts = pgTable("posts", {
  uuid: varchar({ length: 255 }).unique(),
  title: varchar({ length: 255 }),         // 标题
  content: text(),                          // 内容
  cover_url: varchar({ length: 255 }),     // 封面图
  status: varchar({ length: 50 }),         // draft/published
  locale: varchar({ length: 50 }),         // 语言
});
```

**存什么：** 网站博客、新闻、教程文章

---

##### 5. **affiliates 表** - 推广奖励
```typescript
export const affiliates = pgTable("affiliates", {
  user_uuid: varchar({ length: 255 }),         // 推广员UUID
  invited_by: varchar({ length: 255 }),        // 谁邀请的
  paid_order_no: varchar({ length: 255 }),     // 关联订单
  reward_amount: integer(),                     // 奖励金额
  reward_percent: integer(),                    // 奖励比例
});
```

**存什么：** 推广员带来的订单和获得的奖励

---

### 4️⃣ `schema-video.ts` - 视频生成表

#### **videoRequests 表** - 视频生成请求

**作用：** 记录每一次用户请求生成视频的详细信息。

```typescript
export const videoRequests = pgTable("video_requests", {
  // ====== 基本信息 ======
  id: integer().primaryKey(),
  genId: varchar("gen_id", { length: 255 }).unique(),   // 生成ID
  userUuid: varchar("user_uuid", { length: 255 }),      // 用户
  
  // ====== AI提供商 ======
  provider: varchar({ length: 50 }),      // 'kie.ai' | 'fal.ai' | 'runway'
  modelId: varchar("model_id"),           // 模型名称
  generationType: varchar(),               // 'text-to-video' | 'image-to-video'
  
  // ====== 输入内容 ======
  prompt: text(),                          // 提示词（文本描述）
  uploadedImages: text().array(),          // 参考图片
  inputVideoUrl: text(),                   // 输入视频
  
  // ====== 生成参数 ======
  generationParams: jsonb(),               // JSON格式：{aspect_ratio, n_frames, size}
  
  // ====== 状态管理 ======
  status: varchar().default("pending"),    // pending/processing/completed/failed
  createdAt: timestamp().defaultNow(),     // 创建时间
  completedAt: timestamp(),                // 完成时间
  
  // ====== 积分 ======
  creditsCost: integer().default(0),       // 花费积分
  
  // ====== 结果存储 ======
  resultUrl: text(),            // AI返回的原始URL
  storageKey: varchar(),        // R2存储路径
  displayUrl: text(),           // CDN加速URL（给用户看的）
  thumbnailUrl: text(),         // 缩略图
  
  // ====== 视频元数据 ======
  duration: integer(),          // 时长（秒）
  width: integer(),             // 宽度（像素）
  height: integer(),            // 高度（像素）
  fileSize: bigint(),           // 文件大小（字节）
  fps: integer(),               // 帧率
});
```

**工作流程：**
```
1. 用户提交请求 → status: pending
2. 后端调用AI接口 → status: processing
3. AI返回视频URL → resultUrl
4. 下载到R2存储 → storageKey, displayUrl
5. 提取视频信息 → duration, width, height
6. 完成 → status: completed
```

**举例说明：**
```typescript
// 用户想生成一个视频
{
  genId: "vid_abc123",
  userUuid: "user_xyz",
  provider: "kie.ai",
  modelId: "sora-2-text-to-video",
  prompt: "一只猫在海滩上奔跑",
  status: "pending",
  creditsCost: 10,
  generationParams: {
    aspect_ratio: "landscape",
    n_frames: "15",
    size: "standard"
  }
}
```

---

### 5️⃣ `schema-image.ts` - 图片生成表

#### **imageRequests 表** - 图片生成请求

**作用：** 和视频类似，记录图片生成请求。

```typescript
export const imageRequests = pgTable("image_requests", {
  id: integer().primaryKey(),
  genId: varchar("gen_id").unique(),
  userUuid: varchar("user_uuid"),
  
  provider: varchar(),              // 'openai' | 'stability' | 'midjourney'
  modelId: varchar(),               // 'dall-e-3' | 'sd-3'
  prompt: text(),                   // 提示词
  
  status: varchar(),                // pending/processing/completed/failed
  creditsCost: integer(),           // 花费积分
  
  resultUrl: text(),                // AI返回的图片URL
  displayUrl: text(),               // CDN URL
});
```

**更简单：** 
- 图片生成比视频简单，不需要记录时长、帧率等
- 流程和视频基本一样

---

### 6️⃣ `schema-media.ts` - 媒体上传表

#### 1. **mediaUploads 表** - 媒体文件上传

**作用：** 记录用户上传的图片和视频文件。

```typescript
export const mediaUploads = pgTable("media_uploads", {
  uploadId: varchar().unique(),           // 上传ID
  userUuid: varchar(),                    // 用户UUID
  
  // ====== 文件信息 ======
  originalFilename: varchar(),            // 原始文件名
  fileExtension: varchar(),               // .mp4 / .jpg / .png
  fileSize: bigint(),                     // 文件大小
  contentType: varchar(),                 // image/jpeg, video/mp4
  
  // ====== 分类 ======
  mediaType: varchar().default("image"), // 'image' | 'video'
  category: varchar(),                    // 'user_upload' | 'ai_input' | 'ai_result'
  
  // ====== 存储 ======
  storageKey: varchar(),                  // R2存储路径
  publicUrl: text(),                      // 公开URL
  cdnUrl: text(),                         // CDN加速URL
  
  // ====== 上传状态 ======
  uploadStatus: varchar(),                // pending/uploading/success/failed
  uploadError: text(),                    // 错误信息
  
  // ====== 媒体信息 ======
  width: integer(),                       // 宽度
  height: integer(),                      // 高度
  duration: integer(),                    // 时长（视频）
  thumbnailUrl: text(),                   // 缩略图
});
```

**场景举例：**
- 用户上传头像 → category: 'user_upload', mediaType: 'image'
- 用户上传视频作为AI输入 → category: 'ai_input', mediaType: 'video'
- AI生成结果保存 → category: 'ai_result'

---

#### 2. **mediaUploadQuotas 表** - 上传配额限制

**作用：** 限制用户每天能上传多少文件、多大空间。

```typescript
export const mediaUploadQuotas = pgTable("media_upload_quotas", {
  userUuid: varchar().unique(),
  
  // ====== 当前使用量 ======
  dailyUploadCount: integer().default(0),     // 今天上传了多少个文件
  dailyUploadSize: bigint().default(0),       // 今天上传了多少MB
  totalUploadCount: integer().default(0),     // 总共上传了多少个
  totalStorageSize: bigint().default(0),      // 总共占用多少空间
  
  // ====== 配额限制 ======
  maxDailyUploads: integer().default(50),           // 每天最多50个
  maxDailySize: bigint().default(5368709120),       // 每天最多5GB
  maxTotalStorage: bigint().default(53687091200),   // 总共最多50GB
  maxFileSizeImage: bigint().default(52428800),     // 单个图片最大50MB
  maxFileSizeVideo: bigint().default(209715200),    // 单个视频最大200MB
  
  lastResetAt: timestamp(),                   // 上次重置时间（每天0点重置）
});
```

**为什么需要：**
- 防止用户滥用（上传太多文件）
- 控制服务器成本
- 不同会员等级可以设置不同限额

---

### 7️⃣ `schema-file.ts` - 文件管理表

#### 1. **files 表** - 通用文件记录

**作用：** 更通用的文件管理，包括博客图片、公共资源等。

```typescript
export const files = pgTable("files", {
  uuid: varchar().unique(),
  user_uuid: varchar(),              // 可选：用户UUID（公共文件为空）
  
  category: varchar(),               // 'upload' | 'result' | 'blog' | 'assets'
  file_type: varchar(),              // 'image' | 'video' | 'document'
  
  filename: varchar(),               // 文件名
  storage_key: varchar().unique(),   // R2存储路径
  size: bigint(),                    // 大小
  mime_type: varchar(),              // MIME类型
  
  is_public: boolean().default(false),  // 是否公开
  cdn_url: varchar(),                   // CDN URL
  
  deleted_at: timestamp(),           // 软删除时间
});
```

**和 mediaUploads 的区别：**
- `files` 更通用，包括所有类型文件
- `mediaUploads` 专门用于用户上传的媒体文件（图片/视频）
- 可以理解为：mediaUploads 是 files 的一个"特化版本"

---

### 8️⃣ `schema-subscription.ts` - 订阅积分表

#### 1. **subscriptionCreditsSchedule 表** - 积分发放计划

**作用：** 记录订阅用户应该在什么时候自动获得积分。

```typescript
export const subscriptionCreditsSchedule = pgTable(
  "subscription_credits_schedule",
  {
    userUuid: varchar(),              // 用户UUID
    subId: varchar(),                 // Stripe订阅ID
    
    productName: varchar(),           // 产品名称："Pro会员"
    interval: varchar(),              // 'month' | 'year'
    
    creditsPerPeriod: integer(),      // 每个周期给多少积分
    nextScheduledAt: timestamp(),     // 下次发放时间
    
    status: varchar().default("active"),  // 'active' | 'cancelled'
    isActive: boolean().default(true),
    
    lastProcessedAt: timestamp(),     // 上次发放时间
  }
);
```

**举例：**
```typescript
// 用户买了月度会员，每月1号发放100积分
{
  userUuid: "user_123",
  subId: "sub_abc",
  productName: "Pro Monthly",
  interval: "month",
  creditsPerPeriod: 100,
  nextScheduledAt: "2025-11-01 00:00:00",
  status: "active"
}
```

**工作原理：**
```
1. 用户购买订阅 → 创建一条计划记录
2. 定时任务每天检查 → nextScheduledAt 是否到了
3. 到时间了 → 给用户加积分
4. 更新 nextScheduledAt → 下个月1号
```

---

#### 2. **subscriptionCreditsHistory 表** - 积分发放历史

**作用：** 记录每次自动发放积分的详细日志。

```typescript
export const subscriptionCreditsHistory = pgTable(
  "subscription_credits_history",
  {
    scheduleId: integer(),         // 关联的计划ID
    userUuid: varchar(),           // 用户UUID
    
    transNo: varchar().unique(),   // 交易号
    creditsAdded: integer(),       // 发放了多少积分
    
    periodStart: timestamp(),      // 这个周期的开始时间
    periodEnd: timestamp(),        // 这个周期的结束时间
    
    processedAt: timestamp(),      // 实际发放时间
    scheduledFor: timestamp(),     // 原定发放时间
    
    status: varchar(),             // 'completed' | 'failed'
    errorMessage: text(),          // 如果失败，原因是什么
  }
);
```

**为什么需要历史记录：**
- 审计（知道什么时候给谁发了多少积分）
- 调试（如果出问题，可以查日志）
- 用户查询（"我的积分从哪来的？"）

---

## 🔄 表之间的关系

让我用图示说明：

```
┌─────────────┐
│   users     │ ← 用户表（核心）
└──────┬──────┘
       │
       ├─────→ orders（订单）
       │       └─→ credits（积分交易）
       │
       ├─────→ videoRequests（视频生成）
       │
       ├─────→ imageRequests（图片生成）
       │
       ├─────→ mediaUploads（上传文件）
       │       └─→ mediaUploadQuotas（上传配额）
       │
       ├─────→ subscriptionCreditsSchedule（积分计划）
       │       └─→ subscriptionCreditsHistory（积分历史）
       │
       └─────→ affiliates（推广奖励）
```

**关系说明：**
1. **用户购买积分：** users → orders → credits
2. **用户生成视频：** users → videoRequests（扣除积分）
3. **用户上传文件：** users → mediaUploads（检查配额）
4. **订阅自动发积分：** users → subscriptionCreditsSchedule → subscriptionCreditsHistory → credits

---

## 🎯 常见操作示例

### 示例1：查询用户的视频生成记录

```typescript
import { db } from '@/db';
import { videoRequests } from '@/db/schema-video';
import { eq, desc } from 'drizzle-orm';

async function getUserVideos(userUuid: string) {
  const videos = await db()
    .select()
    .from(videoRequests)
    .where(eq(videoRequests.userUuid, userUuid))
    .orderBy(desc(videoRequests.createdAt))
    .limit(10);
  
  return videos;
}
```

---

### 示例2：检查用户上传配额

```typescript
import { mediaUploadQuotas } from '@/db/schema-media';

async function checkUploadQuota(userUuid: string, fileSize: number) {
  const [quota] = await db()
    .select()
    .from(mediaUploadQuotas)
    .where(eq(mediaUploadQuotas.userUuid, userUuid));
  
  if (!quota) {
    return { allowed: false, reason: '配额不存在' };
  }
  
  // 检查每日上传次数
  if (quota.dailyUploadCount >= quota.maxDailyUploads) {
    return { allowed: false, reason: '今日上传次数已用完' };
  }
  
  // 检查每日上传大小
  if (quota.dailyUploadSize + fileSize > quota.maxDailySize) {
    return { allowed: false, reason: '今日上传流量已用完' };
  }
  
  return { allowed: true };
}
```

---

### 示例3：创建视频生成请求

```typescript
import { videoRequests } from '@/db/schema-video';
import { v4 as uuidv4 } from 'uuid';

async function createVideoRequest(userUuid: string, prompt: string) {
  const [request] = await db()
    .insert(videoRequests)
    .values({
      genId: uuidv4(),
      userUuid: userUuid,
      provider: 'kie.ai',
      modelId: 'sora-2-text-to-video',
      generationType: 'text-to-video',
      prompt: prompt,
      status: 'pending',
      creditsCost: 10,
      createdAt: new Date(),
    })
    .returning();
  
  return request;
}
```

---

## 📋 字段命名规范

你项目中使用了两种命名风格：

### 1. **snake_case**（下划线命名）
```typescript
user_uuid: varchar()
created_at: timestamp()
file_type: varchar()
```
- 用于：主要在 schema.ts 中的老表

### 2. **camelCase**（驼峰命名）
```typescript
userUuid: varchar()
createdAt: timestamp()
fileType: varchar()
```
- 用于：新表（video, image, media, subscription）

**建议：** 新表统一用 camelCase，更符合 JavaScript 习惯。

---

## 🛠️ 迁移文件夹（migrations）

**作用：** 记录数据库结构的每次变化。

**工作流程：**
```bash
# 1. 修改 schema.ts（比如加一个字段）
export const users = pgTable("users", {
  id: integer(),
  email: varchar(),
  phone: varchar(),  // ← 新加的字段
});

# 2. 生成迁移文件
pnpm db:generate

# 会创建：src/db/migrations/0001_add_phone_to_users.sql

# 3. 执行迁移（更新真实数据库）
pnpm db:migrate
```

**迁移文件内容：**
```sql
-- 0001_add_phone_to_users.sql
ALTER TABLE users ADD COLUMN phone varchar(50);
```

**好处：**
- 版本控制（知道数据库什么时候改了什么）
- 团队协作（其他人拉代码后也能同步数据库）
- 回滚（可以撤销错误的修改）

---

## 🌱 种子数据（seeds）

**作用：** 初始化测试数据。

**举例：**
```sql
-- seeds/init.sql
INSERT INTO users (uuid, email, nickname) VALUES
  ('admin-001', 'admin@example.com', 'Admin'),
  ('user-001', 'user@example.com', 'Test User');

INSERT INTO products (name, price, credits) VALUES
  ('Starter Pack', 999, 100),
  ('Pro Pack', 4999, 600);
```

**使用场景：**
- 开发环境（本地测试）
- 演示环境（给客户看）

---

## ❓ 常见问题

### Q1: schema.ts 和 schema-video.ts 有什么区别？
**A:** 为了代码组织清晰：
- `schema.ts` - 核心表（用户、订单、积分）
- `schema-video.ts` - 视频生成相关
- `schema-image.ts` - 图片生成相关
- 最终都会合并导入到 schema.ts

### Q2: 为什么有的字段是 varchar，有的是 text？
**A:** 
- `varchar(255)` - 短文本，有长度限制（如邮箱、昵称）
- `text()` - 长文本，无长度限制（如文章内容、提示词）

### Q3: timestamp 的 withTimezone 是什么意思？
**A:** 
- `timestamp({ withTimezone: true })` - 保存时区信息
- 好处：不管用户在哪个时区，都能正确显示时间

### Q4: 为什么有些ID用 integer，有些用 varchar？
**A:** 
- `id: integer()` - 数据库内部主键（自动递增）
- `uuid: varchar()` - 对外公开的ID（防止被猜到）
- `genId: varchar()` - 生成任务ID（需要全局唯一）

### Q5: jsonb 是什么类型？
**A:** 
- JSON格式的字段，可以存储复杂数据
- 举例：`generationParams: {aspect_ratio: "16:9", fps: 30}`
- 灵活，不用提前定义结构

---

## 🎓 学习建议

1. **从简单的表开始看**
   - 先看 `users` 表（最简单）
   - 再看 `videoRequests` 表（理解业务流程）

2. **结合业务理解**
   - 想象用户生成视频的完整流程
   - 每个步骤需要哪些数据

3. **动手实践**
   - 用 `pnpm db:studio` 打开可视化界面
   - 查看真实数据，更直观

4. **看实际使用代码**
   - 去 `src/services/` 文件夹
   - 看这些表在代码中怎么用

---

## 📚 总结

这个 `db` 文件夹是你项目的**数据库蓝图**：

| 文件 | 作用 | 简单理解 |
|------|------|---------|
| `config.ts` | 数据库配置 | 告诉工具数据库在哪 |
| `index.ts` | 连接入口 | 获取数据库连接 |
| `schema.ts` | 核心业务表 | 用户、订单、积分 |
| `schema-video.ts` | 视频生成 | 记录视频生成请求 |
| `schema-image.ts` | 图片生成 | 记录图片生成请求 |
| `schema-media.ts` | 媒体上传 | 用户上传的文件 |
| `schema-file.ts` | 文件管理 | 通用文件记录 |
| `schema-subscription.ts` | 订阅积分 | 自动发放积分 |

**核心思想：** 用 TypeScript 代码定义数据库表结构，然后 Drizzle 帮你自动生成 SQL、提供类型安全的查询接口。

希望这份详解能帮你完全理解 db 文件夹！🎉



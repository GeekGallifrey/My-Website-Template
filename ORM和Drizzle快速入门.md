# ORM 和 Drizzle 快速入门教程

## 🤔 什么是ORM？

**ORM** = **Object-Relational Mapping**（对象关系映射）

简单来说：**ORM就是让你用JavaScript/TypeScript代码来操作数据库，而不用写SQL语句**。

### 传统方式 vs ORM方式

#### ❌ 传统方式（写原始SQL）：
```javascript
// 需要手写SQL语句
const result = await db.query(`
  SELECT * FROM users 
  WHERE email = 'user@example.com' 
  AND status = 'active'
`);

// 插入数据也要写SQL
await db.query(`
  INSERT INTO users (email, nickname, created_at)
  VALUES ('user@example.com', 'John', NOW())
`);
```

**问题：**
- 容易写错SQL语法
- 没有类型提示
- 容易出现SQL注入安全问题
- 代码不好维护

#### ✅ ORM方式（用代码操作）：
```javascript
// 查询数据 - 像写普通代码一样
const user = await db
  .select()
  .from(users)
  .where(eq(users.email, 'user@example.com'))
  .where(eq(users.status, 'active'));

// 插入数据 - 用对象的方式
await db.insert(users).values({
  email: 'user@example.com',
  nickname: 'John',
  createdAt: new Date(),
});
```

**好处：**
- ✨ 有代码提示（自动补全）
- 🔒 类型安全（TypeScript会检查）
- 🛡️ 自动防止SQL注入
- 📝 代码更清晰易读

---

## 🔧 什么是Drizzle？

**Drizzle** 是一个轻量级、高性能的TypeScript ORM库。

在你的项目中已经安装了：
```json
// package.json
"drizzle-orm": "^0.44.2",
"drizzle-kit": "^0.31.1"
```

### 为什么选择Drizzle？

1. **极简** - 学习成本低，API简单
2. **类型安全** - 完美的TypeScript支持
3. **性能好** - 接近原生SQL的性能
4. **轻量级** - 不像Prisma那么重

---

## 📚 Drizzle核心概念

### 1️⃣ **定义表结构（Schema）**

在你的项目中，表结构定义在 `src/db/schema-*.ts` 文件里。

#### 举例：用户表（来自你的项目）

```typescript
// src/db/schema.ts
import { pgTable, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  // 主键ID - 自动递增
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  
  // 字符串字段
  uuid: varchar({ length: 255 }).notNull().unique(),
  email: varchar({ length: 255 }).notNull(),
  nickname: varchar({ length: 255 }),
  
  // 时间字段
  created_at: timestamp({ withTimezone: true }),
  
  // 布尔字段
  is_affiliate: boolean().notNull().default(false),
});
```

**这段代码的意思是：**
- `pgTable("users", {...})` → 创建一个叫 "users" 的PostgreSQL表
- `integer()` → 整数类型
- `varchar({ length: 255 })` → 字符串，最长255个字符
- `.notNull()` → 不能为空
- `.unique()` → 值必须唯一
- `.default(false)` → 默认值

#### 再举例：视频请求表（你的项目）

```typescript
// src/db/schema-video.ts
export const videoRequests = pgTable("video_requests", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  genId: varchar("gen_id", { length: 255 }).notNull().unique(),
  userUuid: varchar("user_uuid", { length: 255 }).notNull(),
  
  // 提示词
  prompt: text(),
  
  // 状态
  status: varchar({ length: 50 }).default("pending").notNull(),
  
  // 花费的积分
  creditsCost: integer("credits_cost").default(0).notNull(),
  
  // JSON格式的参数
  generationParams: jsonb("generation_params"),
});
```

---

### 2️⃣ **连接数据库**

```typescript
// src/db/index.ts
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

export function db() {
  // 从环境变量获取数据库连接地址
  const databaseUrl = process.env.DATABASE_URL;
  
  // 创建PostgreSQL连接
  const client = postgres(databaseUrl, {
    max: 10,  // 最多10个连接
    idle_timeout: 30,  // 空闲30秒后断开
  });
  
  // 返回Drizzle实例
  return drizzle({ client });
}
```

---

### 3️⃣ **使用Drizzle进行数据库操作**

#### 🔍 **查询数据（SELECT）**

```typescript
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq, and, or } from 'drizzle-orm';

// 1. 查询所有用户
const allUsers = await db.select().from(users);

// 2. 根据email查询单个用户
const user = await db
  .select()
  .from(users)
  .where(eq(users.email, 'test@example.com'))
  .limit(1);

// 3. 复杂查询 - 多个条件
const affiliateUsers = await db
  .select()
  .from(users)
  .where(
    and(
      eq(users.is_affiliate, true),
      eq(users.locale, 'zh')
    )
  );

// 4. 或条件
const result = await db
  .select()
  .from(users)
  .where(
    or(
      eq(users.email, 'a@test.com'),
      eq(users.email, 'b@test.com')
    )
  );

// 5. 只选择特定字段
const userEmails = await db
  .select({
    email: users.email,
    nickname: users.nickname
  })
  .from(users);
```

#### ➕ **插入数据（INSERT）**

```typescript
// 1. 插入单条数据
await db.insert(users).values({
  uuid: 'user-123',
  email: 'newuser@example.com',
  nickname: 'New User',
  is_affiliate: false,
});

// 2. 插入多条数据
await db.insert(users).values([
  { uuid: 'user-1', email: 'user1@test.com' },
  { uuid: 'user-2', email: 'user2@test.com' },
  { uuid: 'user-3', email: 'user3@test.com' },
]);

// 3. 插入并返回插入的数据
const [newUser] = await db.insert(users)
  .values({
    uuid: 'user-456',
    email: 'another@example.com',
  })
  .returning();

console.log(newUser.id); // 返回自动生成的ID
```

#### ✏️ **更新数据（UPDATE）**

```typescript
// 1. 更新用户昵称
await db
  .update(users)
  .set({ nickname: 'Updated Name' })
  .where(eq(users.uuid, 'user-123'));

// 2. 更新多个字段
await db
  .update(users)
  .set({
    nickname: 'John Doe',
    locale: 'en',
    updated_at: new Date(),
  })
  .where(eq(users.email, 'test@example.com'));

// 3. 更新并返回更新后的数据
const [updatedUser] = await db
  .update(users)
  .set({ is_affiliate: true })
  .where(eq(users.uuid, 'user-123'))
  .returning();
```

#### 🗑️ **删除数据（DELETE）**

```typescript
// 1. 删除用户
await db
  .delete(users)
  .where(eq(users.uuid, 'user-123'));

// 2. 删除多个用户
await db
  .delete(users)
  .where(eq(users.is_affiliate, false));
```

---

### 4️⃣ **常用查询条件**

```typescript
import { eq, ne, gt, gte, lt, lte, like, between, inArray } from 'drizzle-orm';

// 等于
eq(users.email, 'test@example.com')

// 不等于
ne(users.status, 'deleted')

// 大于
gt(users.credits, 100)

// 大于等于
gte(users.credits, 100)

// 小于
lt(users.credits, 1000)

// 小于等于
lte(users.credits, 1000)

// 模糊匹配
like(users.email, '%@gmail.com')

// 范围
between(users.created_at, startDate, endDate)

// 在列表中
inArray(users.uuid, ['uuid-1', 'uuid-2', 'uuid-3'])
```

---

### 5️⃣ **关联查询（JOIN）**

```typescript
import { videoRequests } from '@/db/schema-video';
import { users } from '@/db/schema';

// 查询视频请求和对应的用户信息
const result = await db
  .select({
    videoId: videoRequests.id,
    prompt: videoRequests.prompt,
    status: videoRequests.status,
    userName: users.nickname,
    userEmail: users.email,
  })
  .from(videoRequests)
  .leftJoin(users, eq(videoRequests.userUuid, users.uuid));
```

---

## 📋 TypeScript类型支持

Drizzle会自动生成TypeScript类型：

```typescript
// 自动推断的类型
export type VideoRequest = typeof videoRequests.$inferSelect;
export type NewVideoRequest = typeof videoRequests.$inferInsert;

// 使用类型
async function createVideoRequest(data: NewVideoRequest) {
  await db.insert(videoRequests).values(data);
}

async function getVideoRequest(id: number): Promise<VideoRequest | undefined> {
  const [result] = await db
    .select()
    .from(videoRequests)
    .where(eq(videoRequests.id, id));
  
  return result;
}
```

---

## 🛠️ Drizzle Kit 命令

在你的项目中可以用这些命令：

```bash
# 1. 生成迁移文件（根据schema变化）
pnpm db:generate

# 2. 执行迁移（更新数据库）
pnpm db:migrate

# 3. 打开Drizzle Studio（可视化管理数据库）
pnpm db:studio

# 4. 直接推送schema到数据库（开发环境）
pnpm db:push
```

---

## 🎯 实战案例：你的项目中

### 场景1：创建视频生成请求

```typescript
// src/services/video-service.ts
import { db } from '@/db';
import { videoRequests } from '@/db/schema-video';
import { v4 as uuidv4 } from 'uuid';

async function createVideoRequest(userUuid: string, prompt: string) {
  const [request] = await db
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
      generationParams: {
        aspect_ratio: 'landscape',
        n_frames: '15',
        size: 'standard',
      },
    })
    .returning();
  
  return request;
}
```

### 场景2：查询用户的视频请求

```typescript
import { desc } from 'drizzle-orm';

async function getUserVideoRequests(userUuid: string) {
  const requests = await db
    .select()
    .from(videoRequests)
    .where(eq(videoRequests.userUuid, userUuid))
    .orderBy(desc(videoRequests.createdAt))
    .limit(20);
  
  return requests;
}
```

### 场景3：更新视频生成状态

```typescript
async function updateVideoStatus(
  genId: string, 
  status: 'processing' | 'completed' | 'failed',
  resultUrl?: string
) {
  await db
    .update(videoRequests)
    .set({
      status: status,
      resultUrl: resultUrl,
      completedAt: status === 'completed' ? new Date() : undefined,
    })
    .where(eq(videoRequests.genId, genId));
}
```

---

## 📊 对比总结

| 特性 | 原始SQL | Drizzle ORM |
|-----|---------|-------------|
| **代码提示** | ❌ 无 | ✅ 完整 |
| **类型检查** | ❌ 无 | ✅ 完整 |
| **SQL注入防护** | ⚠️ 手动处理 | ✅ 自动 |
| **可读性** | ⚠️ 中等 | ✅ 优秀 |
| **学习曲线** | 需要学SQL | 学JavaScript即可 |
| **性能** | 最快 | 接近原生SQL |

---

## 🎓 学习建议

1. **先理解基本概念**：表、字段、主键、外键
2. **从简单开始**：先学会增删改查（CRUD）
3. **看项目代码**：看 `src/db/schema-*.ts` 里的表定义
4. **动手实践**：用 `pnpm db:studio` 打开可视化界面查看数据
5. **逐步深入**：学习关联查询、事务等高级功能

---

## 📖 更多资源

- Drizzle官方文档：https://orm.drizzle.team/
- Drizzle GitHub：https://github.com/drizzle-team/drizzle-orm
- 你的项目schema文件：`sora2/src/db/schema-*.ts`

---

## ❓ 常见问题

### Q1: Schema和数据库有什么关系？
**A:** Schema是用代码定义的表结构，通过`db:generate`生成迁移文件，然后`db:migrate`把结构同步到真实数据库。

### Q2: 为什么要用ORM而不直接写SQL？
**A:** 主要是为了**类型安全**和**开发效率**。TypeScript能帮你检查错误，代码提示让开发更快。

### Q3: Drizzle和Prisma有什么区别？
**A:** 
- Drizzle更轻量、更接近SQL、性能更好
- Prisma功能更丰富、有GUI工具、但体积更大
- Drizzle适合懂SQL的开发者，Prisma适合新手

### Q4: 如何调试SQL查询？
**A:** 可以在查询后面加 `.toSQL()` 查看生成的SQL：
```typescript
const query = db.select().from(users).toSQL();
console.log(query);
```

---

希望这份教程能帮你快速理解ORM和Drizzle！🎉



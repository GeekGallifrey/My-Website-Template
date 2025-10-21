# Cloudflare R2 文件存储系统

完整的文件上传、存储和管理系统,支持 Cloudflare R2 对象存储。

## 功能特性

### 核心功能
- ✅ 服务端文件上传
- ✅ 客户端直传(预签名 URL)
- ✅ 文件下载(公开/私有)
- ✅ 文件删除
- ✅ 用户配额管理
- ✅ 管理员文件管理
- ✅ CDN 加速支持

### 安全特性
- ✅ 文件类型验证
- ✅ 文件大小限制
- ✅ 用户每日上传配额
- ✅ 总存储容量限制
- ✅ 访问权限控制(公开/私有)
- ✅ 管理员权限检查

## 文件路径结构

```
存储桶名称: ai-video-image-saas

存储桶结构:
├── users/{userId}/
│   ├── upload/                                # 用户上传的原始素材
│   │   ├── image/{timestamp}-{uuid}.{ext}     # 图片文件
│   │   ├── video/{timestamp}-{uuid}.{ext}     # 视频文件
│   │   ├── document/{timestamp}-{uuid}.{ext}  # 文档文件
│   │   └── other/{timestamp}-{uuid}.{ext}     # 其他文件
│   │
│   └── result/                                # AI生成的结果文件
│       ├── image/{timestamp}-{uuid}.{ext}     # AI生成的图片
│       ├── video/{timestamp}-{uuid}.{ext}     # AI生成的视频
│       └── other/{timestamp}-{uuid}.{ext}     # 其他结果文件
│
├── blog/                                      # 博客内容
│   ├── image/{timestamp}-{filename}           # 博客图片
│   ├── video/{timestamp}-{filename}           # 博客视频
│   └── other/{timestamp}-{filename}           # 其他博客文件
│
└── assets/                                    # 网站公共资源
    ├── image/{filename}                       # 静态图片资源
    ├── video/{filename}                       # 静态视频资源
    └── other/{filename}                       # 其他静态资源

说明:
- {userId}: 用户的UUID
- {timestamp}: Unix时间戳(毫秒)
- {uuid}: 8位短UUID (完整UUID的前8位)
- {filename}: 原始文件名
- {ext}: 文件扩展名

文件类型分类:
- image: 所有 image/* MIME类型 (jpg, png, gif, webp, svg等)
- video: 所有 video/* MIME类型 (mp4, webm, mov, avi等)
- document: PDF、Word文档、纯文本等
- other: 其他所有类型

路径示例:
- users/abc123/upload/image/1729500000-a1b2c3d4.jpg
- users/abc123/result/video/1729500100-e5f6g7h8.mp4
- blog/image/1729500200-banner.png
- assets/image/logo.svg
```

## 环境配置

在 `.env.development` 中配置以下变量:

```env
# R2 存储配置
STORAGE_ENDPOINT="https://feff7a0c97dc563b7317032203d69f51.r2.cloudflarestorage.com"
STORAGE_REGION="us-east-1"
STORAGE_ACCESS_KEY="your-access-key"
STORAGE_SECRET_KEY="your-secret-key"
STORAGE_BUCKET="ai-video-image-saas"

# CDN 域名(可选)
STORAGE_DOMAIN="https://cdn.yourdomain.com"

# 管理员邮箱(逗号分隔)
ADMIN_EMAILS="admin@example.com,admin2@example.com"
```

## 数据库迁移

```bash
# 生成迁移文件
pnpm db:generate

# 执行迁移
pnpm db:push
```

## API 使用指南

### 1. 服务端上传 (POST /api/file/upload)

**请求:**
```typescript
const formData = new FormData();
formData.append('file', fileBlob);
formData.append('category', 'upload'); // upload | result | blog | assets

const response = await fetch('/api/file/upload', {
  method: 'POST',
  body: formData,
});

const data = await response.json();
// {
//   code: 0,
//   data: {
//     file: {
//       uuid: "...",
//       filename: "test.jpg",
//       url: "https://cdn.yourdomain.com/users/...",
//       size: 1024000,
//       mimeType: "image/jpeg",
//       category: "upload",
//       fileType: "image"
//     }
//   }
// }
```

**特点:**
- 文件通过服务器中转上传
- 适合小文件和简单场景
- 自动处理文件验证和配额检查

### 2. 客户端直传 (POST /api/file/presign)

**步骤1: 获取预签名 URL**
```typescript
const response = await fetch('/api/file/presign', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    filename: 'test.jpg',
    contentType: 'image/jpeg',
    fileSize: 1024000,
    category: 'upload'
  })
});

const { data } = await response.json();
// {
//   presignedUrl: "https://...",
//   fileUuid: "...",
//   storageKey: "users/...",
//   expiresIn: 3600
// }
```

**步骤2: 客户端直接上传到 R2**
```typescript
await fetch(data.presignedUrl, {
  method: 'PUT',
  headers: {
    'Content-Type': 'image/jpeg'
  },
  body: fileBlob
});
```

**步骤3: 确认上传完成**
```typescript
await fetch('/api/file/presign', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    fileUuid: data.fileUuid
  })
});
```

**特点:**
- 文件直接上传到 R2,不占用服务器带宽
- 适合大文件上传
- 可监听上传进度

### 3. 文件下载 (GET /api/file/download/[fileId])

```typescript
// 直接访问下载链接(会自动重定向到文件URL)
window.location.href = `/api/file/download/${fileUuid}`;

// 或使用自定义过期时间
window.location.href = `/api/file/download/${fileUuid}?expiresIn=7200`;
```

**权限控制:**
- 公开文件(blog/assets): 任何人可访问
- 私有文件(upload/result): 仅文件所有者可访问

### 4. 管理员 API

#### 文件列表 (GET /api/admin/file/list)
```typescript
const response = await fetch('/api/admin/file/list?page=1&limit=50&category=upload');
```

#### 删除文件 (DELETE /api/admin/file/[fileId])
```typescript
await fetch(`/api/admin/file/${fileUuid}`, {
  method: 'DELETE'
});
```

#### 存储统计 (GET /api/admin/file/stats)
```typescript
const response = await fetch('/api/admin/file/stats');
// {
//   totalFiles: 1234,
//   totalSize: 1073741824,
//   totalSizeMB: "1024.00",
//   filesByCategory: { upload: 500, result: 400, blog: 200 },
//   filesByType: { image: 800, video: 300, other: 134 },
//   recentFiles: [...]
// }
```

## 文件配额

每个用户的默认配额(可在数据库中自定义):

- **每日上传数量**: 100 个文件
- **每日上传大小**: 1GB
- **总存储容量**: 10GB
- **单文件大小**:
  - 图片: 5MB
  - 视频: 100MB
  - 文档: 10MB
  - 其他: 20MB

## 允许的文件类型

### 图片
- `image/jpeg`, `image/png`, `image/gif`, `image/webp`, `image/svg+xml`

### 视频
- `video/mp4`, `video/webm`, `video/quicktime`, `video/x-msvideo`

### 文档
- `application/pdf`, `application/msword`, `text/plain`

## 代码结构

```
src/
├── lib/
│   └── storage.ts              # Storage 类 - R2 操作封装
├── db/
│   ├── schema.ts              # 数据库 schema 主文件
│   └── schema-file.ts         # 文件相关表定义
├── models/
│   └── file.ts                # 文件数据库操作
├── services/
│   └── file.ts                # 文件业务逻辑
└── app/api/
    ├── file/
    │   ├── upload/route.ts    # 服务端上传
    │   ├── presign/route.ts   # 预签名 URL
    │   └── download/[fileId]/route.ts  # 文件下载
    └── admin/file/
        ├── list/route.ts      # 文件列表
        ├── [fileId]/route.ts  # 删除文件
        └── stats/route.ts     # 存储统计
```

## 使用示例

### React 组件示例 - 服务端上传

```tsx
'use client';

import { useState } from 'react';

export function FileUpload() {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', 'upload');

    try {
      const response = await fetch('/api/file/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (result.code === 0) {
        console.log('Upload success:', result.data.file);
        // 使用 result.data.file.url 显示文件
      } else {
        console.error('Upload failed:', result.msg);
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <input
        type="file"
        onChange={handleUpload}
        disabled={uploading}
      />
      {uploading && <p>Uploading...</p>}
    </div>
  );
}
```

### React 组件示例 - 客户端直传(带进度)

```tsx
'use client';

import { useState } from 'react';

export function DirectUpload() {
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setProgress(0);

    try {
      // 1. Get presigned URL
      const presignRes = await fetch('/api/file/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          fileSize: file.size,
          category: 'upload'
        })
      });

      const { data } = await presignRes.json();

      // 2. Upload directly to R2 with progress
      await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const percent = (e.loaded / e.total) * 100;
            setProgress(percent);
          }
        });

        xhr.addEventListener('load', () => {
          if (xhr.status === 200) {
            resolve(null);
          } else {
            reject(new Error('Upload failed'));
          }
        });

        xhr.addEventListener('error', () => reject(new Error('Upload error')));

        xhr.open('PUT', data.presignedUrl);
        xhr.setRequestHeader('Content-Type', file.type);
        xhr.send(file);
      });

      // 3. Confirm upload
      await fetch('/api/file/presign', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileUuid: data.fileUuid })
      });

      console.log('Upload completed!');
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <input
        type="file"
        onChange={handleUpload}
        disabled={uploading}
      />
      {uploading && (
        <div>
          <div>Progress: {progress.toFixed(0)}%</div>
          <progress value={progress} max="100" />
        </div>
      )}
    </div>
  );
}
```

## 注意事项

1. **环境变量**: 确保所有 R2 配置正确设置
2. **数据库迁移**: 运行 `pnpm db:push` 创建表
3. **管理员权限**: 在 `ADMIN_EMAILS` 中配置管理员邮箱
4. **CDN 配置**: 如需 CDN,配置 `STORAGE_DOMAIN`
5. **配额管理**: 根据需要在数据库中调整用户配额

## 故障排除

### 上传失败
- 检查 R2 凭证是否正确
- 检查文件大小是否超限
- 检查用户配额是否用完

### 下载失败
- 检查文件是否存在
- 检查访问权限(私有文件需要登录)
- 检查 R2 bucket 权限设置

### 配额问题
- 查看 `file_quotas` 表中的用户配额
- 每日配额会在 24 小时后自动重置
- 管理员可手动调整配额限制

## 扩展功能

后续可以添加的功能:
- [ ] 图片自动压缩和缩略图生成
- [ ] 视频转码支持
- [ ] 文件分享功能
- [ ] 文件夹组织
- [ ] 批量上传
- [ ] 回收站(软删除恢复)

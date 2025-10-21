# 📝 GitHub 提交标准操作流程 (SOP)

## 🎯 目标
确保代码提交规范、可追溯、易于团队协作和代码回滚。

---

## 📋 提交前检查清单

在提交代码前，请确认：

- [ ] 代码已在本地测试通过
- [ ] 没有遗留的 console.log、debugger 等调试代码
- [ ] 代码符合项目规范（格式、命名等）
- [ ] 已更新相关文档（如有必要）
- [ ] 没有提交敏感信息（密钥、密码等）
- [ ] .gitignore 已正确配置

---

## 🔄 标准提交流程

### 步骤 1: 查看当前状态

```bash
# 查看当前分支
git branch

# 查看文件变动状态
git status

# 查看具体改动内容
git diff
```

**目的：** 了解当前有哪些文件被修改了。

---

### 步骤 2: 拉取最新代码

```bash
# 确保在正确的分支上
git checkout main  # 或 master、dev 等

# 拉取远程最新代码
git pull origin main
```

**⚠️ 重要：** 提交前先拉取，避免冲突。

---

### 步骤 3: 添加要提交的文件

#### 方式 A：添加所有修改的文件
```bash
git add .
```

#### 方式 B：添加特定文件
```bash
git add src/db/schema.ts
git add src/services/credit.ts
```

#### 方式 C：交互式添加（推荐）
```bash
git add -p
# 会逐个显示改动，你可以选择 y(yes) 或 n(no)
```

---

### 步骤 4: 查看暂存区状态

```bash
# 查看已暂存的文件
git status

# 查看暂存的具体改动
git diff --staged
```

**目的：** 确认要提交的内容是否正确。

---

### 步骤 5: 提交代码

```bash
git commit -m "feat: 添加订阅积分自动发放功能"
```

**提交信息格式规范：**
```
<type>: <subject>

[optional body]

[optional footer]
```

---

## 📝 提交信息规范

### Type 类型（必填）

| Type | 说明 | 示例 |
|------|------|------|
| `feat` | 新功能 | `feat: 添加视频生成接口` |
| `fix` | 修复bug | `fix: 修复支付回调失败问题` |
| `docs` | 文档更新 | `docs: 更新API文档` |
| `style` | 代码格式调整（不影响功能） | `style: 格式化代码` |
| `refactor` | 代码重构 | `refactor: 重构积分服务` |
| `perf` | 性能优化 | `perf: 优化数据库查询` |
| `test` | 添加测试 | `test: 添加积分服务测试` |
| `chore` | 构建/工具变动 | `chore: 更新依赖包` |
| `revert` | 回滚 | `revert: 回滚视频接口修改` |

### Subject 主题（必填）

- 简洁明了，不超过50个字符
- 使用祈使语气："添加"而非"添加了"
- 首字母小写
- 结尾不加句号

### 示例

#### ✅ 好的提交信息
```bash
git commit -m "feat: 添加订阅自动续费功能"
git commit -m "fix: 修复视频生成失败后积分未退还的问题"
git commit -m "docs: 更新数据库设计文档"
git commit -m "refactor: 优化Stripe webhook处理逻辑"
```

#### ❌ 不好的提交信息
```bash
git commit -m "update"           # 太模糊
git commit -m "修改了一些文件"    # 没有说明改了什么
git commit -m "fix bug"          # 没有说明修复了什么bug
git commit -m "临时提交"         # 不专业
```

---

### 详细提交信息（可选）

对于复杂的改动，建议添加详细说明：

```bash
git commit -m "feat: 添加订阅积分自动发放功能

- 实现 Stripe webhook 接收和验证
- 添加订阅续费订单创建逻辑
- 实现积分自动增加和防重复检查
- 更新相关数据库表结构

相关 Issue: #123"
```

**使用编辑器编写：**
```bash
git commit
# 会打开默认编辑器，可以编写多行提交信息
```

---

## 🌿 分支管理策略

### 主要分支

```
main (master)     # 生产环境，稳定版本
  ↓
dev               # 开发环境，测试版本
  ↓
feature/xxx       # 功能分支
fix/xxx           # 修复分支
```

---

### 创建功能分支

```bash
# 1. 从 main 创建新分支
git checkout main
git pull origin main
git checkout -b feature/subscription-credits

# 2. 在功能分支上开发
# ... 编写代码 ...

# 3. 提交到功能分支
git add .
git commit -m "feat: 添加订阅积分功能"
git push origin feature/subscription-credits

# 4. 在 GitHub 创建 Pull Request
# 5. Code Review 通过后合并到 main
```

---

### 分支命名规范

```bash
feature/功能名称          # 新功能
fix/bug描述              # bug修复
hotfix/紧急修复          # 生产环境紧急修复
refactor/重构模块        # 代码重构
docs/文档更新            # 文档更新
```

**示例：**
```bash
feature/stripe-webhook
feature/video-generation
fix/payment-callback-error
fix/credit-deduction-bug
hotfix/database-connection
refactor/order-service
docs/api-documentation
```

---

## 🚀 推送到远程仓库

### 首次推送

```bash
# 推送当前分支到远程
git push -u origin feature/subscription-credits
```

`-u` 参数会设置上游分支，以后只需 `git push` 即可。

---

### 后续推送

```bash
git push
```

---

### 强制推送（谨慎使用）

```bash
# ⚠️ 危险操作！会覆盖远程代码
git push -f origin feature/xxx

# 更安全的方式
git push --force-with-lease origin feature/xxx
```

**何时使用：**
- 修改了提交历史（如 rebase）
- 确认不会影响其他人的工作

**⚠️ 绝对禁止：**
- `git push -f origin main`（强制推送到主分支）

---

## 🔧 常用 Git 命令

### 查看状态

```bash
git status                    # 查看文件状态
git log                       # 查看提交历史
git log --oneline             # 简洁的提交历史
git log --graph --all         # 图形化显示分支历史
git diff                      # 查看未暂存的改动
git diff --staged             # 查看已暂存的改动
```

---

### 撤销操作

```bash
# 撤销工作区的修改（未 add）
git checkout -- filename.ts
git restore filename.ts

# 撤销暂存区的文件（已 add，未 commit）
git reset HEAD filename.ts
git restore --staged filename.ts

# 撤销最后一次提交（保留改动）
git reset --soft HEAD^

# 撤销最后一次提交（丢弃改动）
git reset --hard HEAD^

# 修改最后一次提交信息
git commit --amend
```

---

### 储藏改动

```bash
# 临时保存当前改动
git stash

# 查看储藏列表
git stash list

# 恢复最近的储藏
git stash pop

# 恢复特定储藏
git stash apply stash@{0}

# 删除储藏
git stash drop stash@{0}
```

**使用场景：**
- 需要切换分支，但当前改动还不想提交
- 临时处理紧急bug

---

### 分支操作

```bash
# 查看本地分支
git branch

# 查看所有分支（包括远程）
git branch -a

# 创建新分支
git branch feature/new-feature

# 切换分支
git checkout feature/new-feature

# 创建并切换（推荐）
git checkout -b feature/new-feature

# 删除本地分支
git branch -d feature/old-feature

# 删除远程分支
git push origin --delete feature/old-feature

# 重命名分支
git branch -m old-name new-name
```

---

### 合并操作

```bash
# 合并分支到当前分支
git checkout main
git merge feature/subscription-credits

# 变基（整理提交历史）
git rebase main
```

---

## 🚨 冲突处理

### 发生冲突时

```bash
# 1. 拉取代码时提示冲突
git pull origin main
# Auto-merging src/services/credit.ts
# CONFLICT (content): Merge conflict in src/services/credit.ts

# 2. 查看冲突文件
git status

# 3. 打开文件，找到冲突标记
<<<<<<< HEAD
// 你的代码
=======
// 别人的代码
>>>>>>> origin/main

# 4. 手动解决冲突，删除标记，保留正确的代码

# 5. 标记为已解决
git add src/services/credit.ts

# 6. 完成合并
git commit -m "fix: 解决积分服务合并冲突"
```

---

### 预防冲突

- 经常拉取最新代码 `git pull`
- 避免多人同时修改同一文件
- 功能分支及时合并回主分支

---

## 📦 完整工作流程示例

### 场景：添加新功能

```bash
# 1. 确保在主分支，拉取最新代码
git checkout main
git pull origin main

# 2. 创建功能分支
git checkout -b feature/auto-credit-allocation

# 3. 开发功能
# ... 编写代码 ...

# 4. 查看改动
git status
git diff

# 5. 添加文件到暂存区
git add src/services/subscription-credit.service.ts
git add src/db/schema-subscription.ts

# 6. 提交
git commit -m "feat: 实现订阅积分自动发放功能

- 添加订阅积分计划表和历史表
- 实现定时任务检查和发放逻辑
- 添加防重复发放机制

相关 Issue: #45"

# 7. 推送到远程
git push -u origin feature/auto-credit-allocation

# 8. 在 GitHub 创建 Pull Request

# 9. Code Review 通过后，合并到 main

# 10. 删除本地功能分支
git checkout main
git pull origin main
git branch -d feature/auto-credit-allocation
```

---

### 场景：修复线上 Bug

```bash
# 1. 从 main 创建 hotfix 分支
git checkout main
git pull origin main
git checkout -b hotfix/payment-callback-error

# 2. 修复 bug
# ... 修改代码 ...

# 3. 提交
git add src/services/stripe.ts
git commit -m "fix: 修复支付回调失败导致积分未增加的问题

- 添加支付状态检查
- 增加错误日志记录
- 修复 metadata 读取逻辑"

# 4. 推送
git push -u origin hotfix/payment-callback-error

# 5. 创建 PR，紧急合并

# 6. 部署到生产环境

# 7. 删除 hotfix 分支
git checkout main
git pull origin main
git branch -d hotfix/payment-callback-error
git push origin --delete hotfix/payment-callback-error
```

---

## 🛡️ .gitignore 配置

确保敏感文件不会被提交：

```bash
# 查看 .gitignore
cat .gitignore

# 添加忽略规则
echo ".env.local" >> .gitignore
echo "node_modules/" >> .gitignore
```

**你的项目应该忽略：**
```
# 环境变量
.env
.env.local
.env.development
.env.production

# 依赖
node_modules/
.pnpm-store/

# 构建产物
.next/
dist/
build/

# 日志
*.log
logs/

# 编辑器
.vscode/
.idea/
*.swp

# 系统文件
.DS_Store
Thumbs.db

# 测试
coverage/

# 临时文件
tmp/
temp/
```

---

## ⚠️ 不要提交的内容

### ❌ 绝对不能提交

- `.env` 文件（包含密钥、密码）
- `node_modules/`（依赖包）
- 编译产物（`.next/`, `dist/`, `build/`）
- 日志文件（`*.log`）
- 临时文件
- 个人配置（`.vscode/settings.json`）
- 数据库备份文件
- 大文件（视频、图片等，应该用 Git LFS）

### ✅ 应该提交

- 源代码
- 配置文件模板（`.env.example`）
- 文档（`README.md`, `*.md`）
- package.json, package-lock.json
- 数据库迁移文件
- 小的静态资源（图标等）

---

## 🔍 提交前自检

### 检查命令

```bash
# 1. 查看将要提交的文件
git status

# 2. 查看具体改动
git diff --staged

# 3. 检查是否有敏感信息
grep -r "password\|secret\|api_key" src/

# 4. 运行测试（如果有）
npm test

# 5. 检查代码规范（如果配置了）
npm run lint
```

---

## 📊 查看提交历史

```bash
# 查看最近 5 条提交
git log -5

# 简洁格式
git log --oneline -10

# 查看某个文件的修改历史
git log -- src/services/credit.ts

# 查看某次提交的详细内容
git show <commit-hash>

# 查看谁修改了某个文件
git blame src/services/credit.ts

# 搜索提交信息
git log --grep="积分"
```

---

## 🤝 团队协作最佳实践

### 1. 提交频率
- ✅ 每完成一个小功能就提交
- ✅ 每天至少提交一次
- ❌ 不要积累几天的改动一次性提交

### 2. 提交粒度
- ✅ 每次提交只做一件事
- ✅ 相关改动放在一起
- ❌ 不要把多个不相关的改动混在一起

### 3. 代码审查
- 提交前自己先 review 一遍
- 创建 Pull Request 请求审查
- 及时回复审查意见

### 4. 分支管理
- 功能开发用功能分支
- 不要直接在 main 分支开发
- 功能完成后及时合并和删除分支

### 5. 拉取更新
- 每天开始工作前先 `git pull`
- 推送前先 `git pull`
- 遇到冲突及时解决

---

## 🆘 常见问题处理

### 问题 1: 提交了不该提交的文件

```bash
# 从暂存区移除（未 commit）
git reset HEAD .env

# 从提交中移除（已 commit）
git rm --cached .env
git commit -m "chore: 移除 .env 文件"
```

---

### 问题 2: 提交信息写错了

```bash
# 修改最后一次提交信息
git commit --amend

# 会打开编辑器，修改后保存
```

---

### 问题 3: 提交到了错误的分支

```bash
# 1. 撤销提交（保留改动）
git reset --soft HEAD^

# 2. 切换到正确的分支
git checkout correct-branch

# 3. 重新提交
git add .
git commit -m "feat: 正确的提交"
```

---

### 问题 4: 想要撤销某次提交

```bash
# 方式 1: 创建一个新的反向提交（推荐）
git revert <commit-hash>

# 方式 2: 重置到某个提交（危险）
git reset --hard <commit-hash>
```

---

### 问题 5: 忘记切换分支就开始开发了

```bash
# 使用 stash 转移改动
git stash
git checkout correct-branch
git stash pop
```

---

### 问题 6: Push 被拒绝

```bash
# 错误信息：
# ! [rejected]        main -> main (fetch first)

# 解决方法：先拉取再推送
git pull origin main
# 如果有冲突，解决冲突后
git push origin main
```

---

## 📚 学习资源

### 常用文档
- [Git 官方文档](https://git-scm.com/doc)
- [GitHub Guides](https://guides.github.com/)
- [Learn Git Branching](https://learngitbranching.js.org/) - 交互式学习

### 速查表
- [Git Cheat Sheet](https://education.github.com/git-cheat-sheet-education.pdf)

---

## ✅ 提交检查清单（Checklist）

在推送代码前，请确认：

```
提交前检查：
□ 代码已在本地测试运行
□ 没有 console.log、debugger 等调试代码
□ 没有提交敏感信息（.env、密钥）
□ 代码格式规范
□ 提交信息清晰明确
□ 已拉取最新代码
□ 解决了所有冲突
□ 相关文档已更新

提交后检查：
□ GitHub 上已看到提交
□ CI/CD 构建通过（如果有）
□ 通知团队成员（如需要）
```

---

## 🎯 总结

### 基本流程
```bash
git pull              # 拉取最新代码
# ... 开发 ...
git status            # 查看改动
git add .             # 添加到暂存区
git commit -m "..."   # 提交
git push              # 推送到远程
```

### 核心原则
1. **经常提交** - 小步快跑
2. **清晰的提交信息** - 方便追溯
3. **使用分支** - 隔离功能开发
4. **及时拉取** - 减少冲突
5. **代码审查** - 提高质量

---

## 🔗 快速参考

```bash
# 查看状态
git status

# 提交流程
git add .
git commit -m "feat: xxx"
git push

# 分支操作
git checkout -b feature/xxx
git checkout main
git merge feature/xxx

# 撤销操作
git reset HEAD^           # 撤销提交
git checkout -- file      # 撤销修改
git revert <commit>       # 反向提交

# 查看历史
git log --oneline
git log --graph --all
```

---

**记住：提交是廉价的，不要害怕提交！**

有问题随时参考这份 SOP 或向团队求助。🚀


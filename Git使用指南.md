# Git 使用指南 - 批量图片打码工具

## 🎉 Git 仓库已初始化完成！

您的项目已经成功初始化为 Git 仓库，并完成了首次提交。

## 📋 当前状态
- ✅ Git 仓库已初始化
- ✅ .gitignore 文件已创建
- ✅ 所有项目文件已添加到版本控制
- ✅ 首次提交已完成

## 🚀 推送到远程仓库

### 方法一：推送到 GitHub

#### 1. 在 GitHub 上创建新仓库
1. 访问 [GitHub](https://github.com)
2. 点击右上角的 "+" 按钮，选择 "New repository"
3. 输入仓库名称，如：`image-mosaic-tool`
4. 选择 "Public" 或 "Private"
5. **不要**勾选 "Initialize this repository with a README"
6. 点击 "Create repository"

#### 2. 连接远程仓库并推送
```bash
# 添加远程仓库（替换为您的GitHub用户名和仓库名）
git remote add origin https://github.com/YOUR_USERNAME/image-mosaic-tool.git

# 推送到远程仓库
git branch -M main
git push -u origin main
```

### 方法二：推送到 GitLab

#### 1. 在 GitLab 上创建新项目
1. 访问 [GitLab](https://gitlab.com)
2. 点击 "New project"
3. 选择 "Create blank project"
4. 输入项目名称和描述
5. 选择可见性级别
6. **不要**勾选 "Initialize repository with a README"
7. 点击 "Create project"

#### 2. 连接远程仓库并推送
```bash
# 添加远程仓库（替换为您的GitLab用户名和项目名）
git remote add origin https://gitlab.com/YOUR_USERNAME/image-mosaic-tool.git

# 推送到远程仓库
git branch -M main
git push -u origin main
```

### 方法三：推送到 Gitee（码云）

#### 1. 在 Gitee 上创建新仓库
1. 访问 [Gitee](https://gitee.com)
2. 点击右上角的 "+" 按钮，选择 "新建仓库"
3. 输入仓库名称和描述
4. 选择是否开源
5. **不要**勾选 "使用Readme文件初始化这个仓库"
6. 点击 "创建"

#### 2. 连接远程仓库并推送
```bash
# 添加远程仓库（替换为您的Gitee用户名和仓库名）
git remote add origin https://gitee.com/YOUR_USERNAME/image-mosaic-tool.git

# 推送到远程仓库
git branch -M main
git push -u origin main
```

## 🔧 常用 Git 命令

### 基本操作
```bash
# 查看状态
git status

# 查看提交历史
git log --oneline

# 查看远程仓库
git remote -v

# 拉取最新代码
git pull origin main
```

### 日常开发流程
```bash
# 1. 修改文件后，查看变更
git status
git diff

# 2. 添加变更到暂存区
git add .
# 或添加特定文件
git add filename.js

# 3. 提交变更
git commit -m "描述您的更改"

# 4. 推送到远程仓库
git push origin main
```

### 分支管理
```bash
# 创建新分支
git branch feature-new-function

# 切换分支
git checkout feature-new-function

# 创建并切换到新分支
git checkout -b feature-new-function

# 合并分支
git checkout main
git merge feature-new-function

# 删除分支
git branch -d feature-new-function
```

## 📝 提交信息规范

建议使用以下格式编写提交信息：

```
类型: 简短描述

详细描述（可选）
```

**类型示例：**
- `feat`: 新功能
- `fix`: 修复bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建过程或辅助工具的变动

**示例：**
```bash
git commit -m "feat: 添加图片批量处理功能"
git commit -m "fix: 修复图片上传失败的问题"
git commit -m "docs: 更新README文档"
```

## 🔒 安全注意事项

1. **不要提交敏感信息**：
   - API密钥
   - 密码
   - 个人信息
   - 配置文件中的敏感数据

2. **使用 .gitignore**：
   - 已为您创建了 `.gitignore` 文件
   - 包含了常见的忽略规则
   - 可根据需要添加更多规则

3. **定期备份**：
   - 定期推送到远程仓库
   - 考虑使用多个远程仓库备份

## 🆘 常见问题解决

### 1. 推送被拒绝
```bash
# 先拉取远程更改
git pull origin main
# 解决冲突后再推送
git push origin main
```

### 2. 撤销最后一次提交
```bash
# 撤销提交但保留更改
git reset --soft HEAD~1

# 完全撤销提交和更改
git reset --hard HEAD~1
```

### 3. 修改最后一次提交信息
```bash
git commit --amend -m "新的提交信息"
```

### 4. 查看文件变更历史
```bash
git log --follow filename.js
```

## 🎯 下一步建议

1. **创建 README.md**：为项目添加详细的说明文档
2. **设置 GitHub Pages**：如果使用GitHub，可以启用Pages功能展示项目
3. **添加 LICENSE**：为项目选择合适的开源许可证
4. **创建 Issues**：使用Issues功能跟踪bug和功能请求
5. **设置 CI/CD**：配置自动化部署流程

---

**恭喜！您的批量图片打码工具项目现在已经在Git版本控制下了！** 🎊
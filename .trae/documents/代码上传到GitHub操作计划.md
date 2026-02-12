# 代码上传到GitHub操作计划

## 步骤1：检查Git身份配置
- 运行命令检查当前的Git用户邮箱和姓名配置
- 如果未配置，按照指南设置真实的GitHub注册邮箱和显示姓名

## 步骤2：添加文件到Git仓库
- 执行 `git add .` 命令将所有未跟踪的文件添加到暂存区
- 确保 `.gitignore` 文件正确配置，避免提交不必要的文件

## 步骤3：提交代码
- 执行 `git commit -m "Initial grocery shopping website project"` 命令提交代码
- 使用描述性的提交信息，反映项目的实际内容

## 步骤4：关联远程GitHub仓库
- **需要用户提供**：GitHub仓库的URL
- 执行 `git remote add origin <GitHub_URL>` 命令关联远程仓库
- 确保URL格式正确，不包含尖括号

## 步骤5：推送代码到GitHub
- 执行 `git push -u origin main` 命令将代码推送到远程仓库
- 使用 `-u` 参数设置默认上游分支，方便后续推送

## 注意事项
- 确保GitHub仓库已创建且为空
- 确保 `.env` 文件中的敏感信息不会被提交（已在 `.gitignore` 中）
- 如果遇到权限问题，检查GitHub个人访问令牌是否正确配置

## 预期结果
- 代码成功上传到GitHub仓库
- 远程仓库显示完整的项目结构
- 可以在GitHub网站上查看和管理代码
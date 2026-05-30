# PR 创建说明

本文件包含在本仓库中创建变更分支、提交并发起 Pull Request 的命令示例。

请在本地仓库根目录运行以下命令：

```bash
# 创建并切换到新分支
git checkout -b feat/technician-portal

# 添加所有变更并提交
git add -A
git commit -m "feat(technician-portal): implement portal, details, and cost tracking

See openspec/changes/technician-portal/2026-05-30-technician-portal.md"

# 推送到远程并创建 PR（使用你的远程仓库名/分支）
git push -u origin feat/technician-portal

# 可选：在 GitHub 上使用 hub 或 gh 创建 PR
# gh pr create --title "feat: Technician Portal" --body "See openspec/changes/technician-portal/2026-05-30-technician-portal.md" --base main
```

如果需要，我可以在本环境尝试创建分支并提交（可能需要可用的 git 配置与远程权限）。

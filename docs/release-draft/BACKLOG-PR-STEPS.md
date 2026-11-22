# BACKLOG 回填 PR 步骤草稿（31 号口径，冻结待授权）

1. `cd ~/Downloads/.github`（确认本地 `.github` 仓工作区干净）
2. `git pull --ff-only origin main`（改 `BACKLOG.md` 前先拉取最新 `main`）
3. 编辑 `BACKLOG.md`：R2 罕见病表 #82 行「肿瘤相关骨软化症（Tumor-Induced Osteomalacia, TIO）」状态列 `⬜` → `🔵`（`2026-11-22` · issue #93 认领 + `tio-workbench` 开发版装机）
4. 只改状态列与仓库登记，不动其他行
5. `git checkout -b backlog/tio-status && git commit -am "docs(backlog): mark #82 tio-workbench in progress" && git push -u origin backlog/tio-status` → 提 PR 到 `.github` `main`
6. PR 描述引用 issue #93 与 `tio-workbench` commit
- **未执行**：等维护者明确授权（M8 冻结）。

# 玄知 XUANZHI 用户系统接入（Supabase）

此项目静态部署在 GitHub Pages。注册登录、跨设备云端记录与账户注销需要独立的身份认证/数据库服务；不能只靠静态网页实现。本项目已添加 Supabase 前端接入、带 RLS 的数据表、Pages 构建配置和账户注销 Edge Function。

## 一次性启用步骤

1. 创建 Supabase 项目，进入 Project Settings → API，复制 Project URL 与 anon/public key。
2. 在 Supabase SQL Editor 运行本仓库的 `supabase/schema.sql`。记录和命盘资料表均开启 RLS，只允许用户读写自己的行。
3. 在 GitHub 仓库 Settings → Secrets and variables → Actions → New repository secret 中添加：
   - `VITE_SUPABASE_URL`：Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY`：Supabase anon/public key（前端公开 key；安全性依赖 RLS，绝不能放 service_role key）
4. Supabase Authentication → Providers → Email 中启用 Email 登录，并按需配置邮箱验证。Auth 的站点 URL / Redirect URLs 添加 `https://doggpigg.github.io/esoterica/`。
5. 安装 Supabase CLI 并登录后部署注销函数：`supabase functions deploy delete-account`。该函数使用 Supabase Edge Function 的服务端环境变量，service role key 只保留在 Supabase 服务端，绝不加入前端或 GitHub Pages。
6. 提交任意更新触发 Pages 构建；设置完成后用户页面才会启用云端注册/登录。

## 当前功能

- 邮箱注册 / 登录（Supabase Auth）
- 本地占卜记录上传、云端记录拉取合并
- 昵称与当前命盘保存到云端个人档案
- 本地记录导出 JSON、清空本地数据
- 删除云端资料/注销账户入口；账户注销通过 Edge Function 删除 Auth 用户，数据库外键级联清除个人数据

## 隐私原则

- 出生资料不自动上传；只有用户点击“保存个人档案与命盘”才上传当前命盘。
- 记录云端表通过 RLS 按 `auth.uid()` 限制每个账户的数据范围。
- `VITE_SUPABASE_ANON_KEY` 是客户端公开 key，不能承担管理员权限；禁止将 `SUPABASE_SERVICE_ROLE_KEY` 或其他服务端密钥写进前端、仓库或 Pages 构建变量。
- 用户注销前会二次确认。注销只删除云端账户与云端数据；浏览器本地数据保留，用户可单独删除。

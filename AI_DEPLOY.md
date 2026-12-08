# 玄知 XUANZHI AI 对话后端部署

前端仍部署在 GitHub Pages。模型 API Key **只能放在服务端**，不能写入 React、Vite 环境变量或浏览器。

## 1. 部署 Cloudflare Worker

1. 安装 Cloudflare Wrangler：`npm install -g wrangler`
2. 登录：`wrangler login`
3. 在仓库根目录执行：`wrangler deploy`
4. 设置服务端密钥：`wrangler secret put OPENAI_API_KEY`，粘贴你的模型 API Key。
5. 可在 Cloudflare Worker Settings / Variables 设置：
   - `OPENAI_MODEL`（可选，默认 `gpt-4o-mini`）
   - `OPENAI_API_URL`（可选，默认 OpenAI Chat Completions API）
   - `ALLOWED_ORIGIN`（推荐设为 `https://doggpigg.github.io`；默认 *，正式使用请限制来源）

部署后获得类似 `https://esoterica-ai.<你的账号>.workers.dev` 的地址。

## 2. 在网站启用

打开玄知 → 占卜 → AI 问命，将 Worker URL 填入「AI 服务地址」，发送问题即可。服务地址会保存在当前浏览器；对话历史也保存在当前浏览器 localStorage，不会自动同步到其他设备或云端。

## 3. 功能与隐私

- Worker 调用真实模型 API，提供面向东方传统文化与自我觉察的系统提示词，并传递连续聊天上下文。
- 若用户填写出生资料，AI 请求会将其作为个性化背景发送给你配置的模型服务；请在使用前确认你接受该数据处理方式。
- Worker 不存储聊天记录；浏览器历史可在网站个人空间清理本地记录，AI 历史目前可逐条删除。
- 这是文化解读和反思辅助，不是确定预测或医疗、法律、投资建议。
- Worker 提供基础 CORS 与输入限制；上线正式产品前建议增加速率限制、滥用防护和隐私政策。

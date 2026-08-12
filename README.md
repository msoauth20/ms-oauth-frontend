# Microsoft OAuth2 纯前端授权工具（HTML/CSS/JS 分离版）

纯前端版本，无需后端服务器，直接浏览器打开即可使用。

## 文件结构

```
index.html  ← 页面结构
style.css   ← 样式
app.js      ← 前端逻辑
```

## 使用方法

1. 下载全部文件（index.html、style.css、app.js 放同一目录）
2. 双击打开 index.html
3. （可选）展开 ⚙️ 高级配置，填写你的 Client ID 和 Secret
4. 点击「获取授权code」
5. 完成 Microsoft 授权，复制 code
6. 粘贴 code，点击「交换获取 Token」

## 功能

- 🔐 公开客户端 / 机密客户端 自动兼容
- 📧 Mail.Read / Mail.Send 权限
- 🔄 获取 Access Token 和 Refresh Token


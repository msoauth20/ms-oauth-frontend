function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function handleAuthorize() {
  const clientId = document.getElementById('input-client-id').value.trim() || '9e5f94bc-e8a4-4e73-b8be-63364c29d753';
  const scopes = encodeURIComponent('offline_access https://graph.microsoft.com/Mail.Read https://graph.microsoft.com/Mail.Send');
  const redirectUri = encodeURIComponent('http://localhost');
  
  const authUrl = 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize' +
    '?client_id=' + encodeURIComponent(clientId) +
    '&response_type=code' +
    '&redirect_uri=' + redirectUri +
    '&response_mode=query' +
    '&scope=' + scopes +
    '&prompt=consent';
  
  window.open(authUrl, '_blank');
  document.getElementById('input-code').focus();
}

// 页面加载时检查 URL 中是否有 code
window.addEventListener('DOMContentLoaded', function() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  if (code) {
    document.getElementById('input-code').value = code;
    exchangeCode();
  }
});

async function exchangeCode() {
  const code = decodeURIComponent(document.getElementById('input-code').value.trim() || '');
  const el = document.getElementById('result');
  
  if (!code) {
    el.textContent = '❌ 请输入 Authorization Code';
    el.style.color = '#ef9a9a';
    return;
  }

  const clientId = document.getElementById('input-client-id').value.trim() || '9e5f94bc-e8a4-4e73-b8be-63364c29d753';
  const clientSecret = document.getElementById('input-client-secret').value.trim();
  
  el.textContent = '⏳ 正在交换 Token...';
  el.style.color = '#64b5f6';

  // 构建请求体
  const body = new URLSearchParams({
    client_id: clientId,
    scope: 'offline_access https://graph.microsoft.com/Mail.Read https://graph.microsoft.com/Mail.Send',
    code: code,
    redirect_uri: 'http://localhost',
    grant_type: 'authorization_code',
  });

  // 仅机密客户端添加 client_secret
  if (clientSecret) {
    body.set('client_secret', clientSecret);
  }

  try {
    const resp = await fetch('https://login.microsoftonline.com/common/oauth2/v2.0/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    const data = await resp.json();

    if (!resp.ok) {
      el.innerHTML = '<div class="error-msg">❌ ' + escapeHTML(data.error_description || data.error || '未知错误') + '</div>';
      return;
    }

    // 显示 token
    el.innerHTML = `
      <div class="token-box">
        <h4>✅ Token 获取成功！</h4>
        <div style="margin-bottom: 12px;">
          <label class="token-label">Access Token:</label>
          <textarea readonly class="token-textarea">${escapeHTML(data.access_token)}</textarea>
        </div>
        <div style="margin-bottom: 12px;">
          <label class="token-label">Refresh Token:</label>
          <textarea readonly class="token-textarea">${escapeHTML(data.refresh_token)}</textarea>
        </div>
        <div class="meta">
          <span>⏱️ 有效期: <strong>${data.expires_in}s</strong> (${Math.round(data.expires_in / 60)} 分钟)</span>
          <span>🔑 类型: <strong>${escapeHTML(data.token_type)}</strong></span>
        </div>
        <div class="meta">
          <span>📎 权限范围: <code>${escapeHTML(data.scope)}</code></span>
        </div>
        <div class="warn">⚠️ 请立即保存 Refresh Token！关闭页面后无法再次查看。</div>
      </div>
    `;
  } catch (e) {
    // 如果 CORS 失败，提示用 Worker 代理
    if (e.message.includes('Failed to fetch') || e.message.includes('NetworkError')) {
      el.innerHTML = `
        <div class="error-msg">
          ❌ 请求失败：CORS 跨域限制<br><br>
          Microsoft 的 token 端点不允许从浏览器直接调用。<br>
          你需要使用 Cloudflare Worker 作为代理。<br><br>
          <a href="https://github.com/msoauth20/msoauth20" style="color: #64b5f6;">→ 使用 Worker 版本</a>
        </div>
      `;
    } else {
      el.innerHTML = '<div class="error-msg">❌ 请求失败: ' + escapeHTML(e.message) + '</div>';
    }
  }
}

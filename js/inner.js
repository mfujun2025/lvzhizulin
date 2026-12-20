(function(){
  document.addEventListener('DOMContentLoaded', function(){
    // ===== 微信复制 =====
    var w = document.getElementById('csWechat');
    if (w) {
      w.addEventListener('click', function(){
        var i = (w.getAttribute('data-wechat') || '').trim();
        i ? copyText(i) : alert('暂无微信号');
      });
    }
    var m = document.getElementById('mfWechat');
    if (m) {
      m.addEventListener('click', function(){
        var i = (m.getAttribute('data-wechat') || '').trim();
        i ? copyText(i) : alert('暂无微信号');
      });
    }

    // ===== 页脚折叠（手机端） =====
    var fh = document.querySelectorAll('.footer-col-header');
    for (var i = 0; i < fh.length; i++) {
      fh[i].addEventListener('click', function(){
        if (window.innerWidth <= 768) {
          this.parentElement.classList.toggle('active');
        }
      });
    }

    // ===== 加载AI客服配置 =====
    loadAiBotConfig();
  });
})();

// ===== 全局函数：复制文本 =====
function copyText(t){
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(t).then(tip).catch(function(){ fall(t); });
  } else {
    fall(t);
  }
}
function fall(t){
  var a = document.createElement('textarea');
  a.value = t;
  a.style.cssText = 'position:fixed;left:-9999px;top:-9999px';
  document.body.appendChild(a);
  a.select();
  try {
    document.execCommand('copy') ? tip() : alert('微信号: ' + t + '\n请手动复制');
  } catch(e) {
    alert('微信号: ' + t + '\n请手动复制');
  }
  document.body.removeChild(a);
}
function tip(){
  var d = document.createElement('div');
  d.textContent = '微信号已复制，快去添加吧！';
  d.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.8);color:#fff;padding:14px 24px;border-radius:10px;font-size:14px;z-index:10001';
  d.className = 'fadeInOut';
  document.body.appendChild(d);
  setTimeout(function(){ d.remove(); }, 2000);
}

// ===== 全局函数：AI客服 =====
var aiBotSessionId = 'bot_' + Date.now() + '_' + Math.random().toString(36).substr(2, 8);
var aiBotHistory = [];
var aiBotSending = false;
var aiBotEnabled = false;
var aiBotLoaded = false;

function toggleAiBot(){
  var d = document.getElementById('aiBotDialog');
  if (!d) return;
  if (d.classList.contains('open')) {
    d.classList.remove('open');
  } else {
    d.classList.add('open');
    var inp = document.getElementById('aiBotInput');
    if (inp) inp.focus();
    checkAiBotQuota();
  }
}

function addAiBotMsg(content, role){
  var body = document.getElementById('aiBotBody');
  if (!body) return null;
  var welcome = document.getElementById('aiBotWelcome');
  if (welcome) welcome.style.display = 'none';
  var div = document.createElement('div');
  div.className = 'ai-bot-msg ' + role;
  div.textContent = content;
  body.appendChild(div);
  body.scrollTop = body.scrollHeight;
  return div;
}

function showAiBotLoading(){
  var body = document.getElementById('aiBotBody');
  if (!body) return;
  var div = document.createElement('div');
  div.className = 'ai-bot-msg loading';
  div.id = 'aiBotLoading';
  div.textContent = '思考中...';
  body.appendChild(div);
  body.scrollTop = body.scrollHeight;
}

function removeAiBotLoading(){
  var el = document.getElementById('aiBotLoading');
  if (el) el.remove();
}

function sendAiBotMsg(){
  if (aiBotSending) return;
  var input = document.getElementById('aiBotInput');
  if (!input) return;
  var msg = input.value.trim();
  if (!msg) return;
  input.value = '';
  addAiBotMsg(msg, 'user');
  aiBotHistory.push({ role: 'user', content: msg });
  showAiBotLoading();
  aiBotSending = true;
  var sendBtn = document.getElementById('aiBotSendBtn');
  if (sendBtn) sendBtn.disabled = true;
  var xhr = new XMLHttpRequest();
  xhr.open('POST', '/api/ai-bot/chat', true);
  xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
  xhr.onload = function(){
    aiBotSending = false;
    if (sendBtn) sendBtn.disabled = false;
    removeAiBotLoading();
    if (xhr.status === 200) {
      try {
        var data = JSON.parse(xhr.responseText);
        var reply = data.reply || '抱歉，暂时无法回答';
        addAiBotMsg(reply, 'bot');
        aiBotHistory.push({ role: 'assistant', content: reply });
      } catch(e) {
        addAiBotMsg('抱歉，服务异常，请稍后再试', 'bot');
      }
    } else {
      addAiBotMsg('抱歉，服务异常，请稍后再试', 'bot');
    }
  };
  xhr.onerror = function(){
    aiBotSending = false;
    if (sendBtn) sendBtn.disabled = false;
    removeAiBotLoading();
    addAiBotMsg('抱歉，网络异常，请稍后再试', 'bot');
  };
  xhr.send('message=' + encodeURIComponent(msg) + '&session_id=' + encodeURIComponent(aiBotSessionId) + '&history=' + encodeURIComponent(JSON.stringify(aiBotHistory.slice(0, -1))));
}

function checkAiBotQuota(){
  var xhr = new XMLHttpRequest();
  xhr.open('GET', '/api/ai-bot/quota?session_id=' + encodeURIComponent(aiBotSessionId), true);
  xhr.onload = function(){
    if (xhr.status === 200) {
      try {
        var data = JSON.parse(xhr.responseText);
        if (!data.can_chat) {
          addAiBotMsg(data.message || '对话服务暂不可用', 'bot');
          var inp = document.getElementById('aiBotInput');
          if (inp) inp.disabled = true;
          var btn = document.getElementById('aiBotSendBtn');
          if (btn) btn.disabled = true;
        }
      } catch(e) {}
    }
  };
  xhr.send();
}

function loadAiBotConfig(){ return; /* static clone: AI bot disabled */
  var xhr = new XMLHttpRequest();
  xhr.open('GET', '/api/ai-bot/config.json', true);
  xhr.onload = function(){
    if (xhr.status === 200) {
      try {
        var data = JSON.parse(xhr.responseText);
        var aiWidget = document.getElementById('aiBotWidget');
        var csBtn = document.getElementById('csAiBot');
        if (data.enabled) {
          aiBotEnabled = true;
          if (aiWidget) aiWidget.style.display = 'block';
          var titleEl = document.getElementById('aiBotTitle');
          if (titleEl) titleEl.textContent = data.bot_name || 'AI助手';
          var welcomeText = document.getElementById('aiBotWelcomeText');
          if (welcomeText && data.welcome_message) welcomeText.textContent = data.welcome_message;
          if (csBtn) csBtn.style.display = 'flex';
        } else {
          if (csBtn) csBtn.style.display = 'none';
        }
      } catch(e) {}
    }
  };
  xhr.send();
}

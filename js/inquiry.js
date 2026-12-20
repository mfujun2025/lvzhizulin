(function(){
/* 静态询盘表单：提交直接推送到飞书群机器人 */
var FEISHU_WEBHOOK = 'https://open.feishu.cn/open-apis/bot/v2/hook/266127ae-3d24-41d7-9f25-34582916b87e';
var formCache = {};

/* 站点根目录相对前缀（页面层级不一，隐私政策链接需相对化） */
function relRoot(){
  var p = location.pathname.replace(/index\.html$/, '');
  var depth = (p.match(/\//g) || []).length - 1;
  var s = '';
  for (var i = 0; i < depth; i++) s += '../';
  return s || './';
}

function esc(v){
  var d = document.createElement('div');
  d.textContent = (v == null ? '' : String(v));
  return d.innerHTML;
}
function ensureStyle(){
  if (document.getElementById('iqStyle')) return;
  var css = '.iq-form{display:grid;grid-template-columns:1fr 1fr;gap:14px}.iq-field{display:flex;flex-direction:column;gap:6px}.iq-field.iq-full{grid-column:1/-1}.iq-field label{font-size:.85rem;font-weight:600;color:#334155}.iq-field input,.iq-field textarea,.iq-field select{width:100%;padding:10px 14px;border:1.5px solid #e2e8f0;border-radius:8px;font-size:.9rem;color:#1e293b;background:#fff;outline:none;box-sizing:border-box;transition:border-color .2s}.iq-field input:focus,.iq-field textarea:focus,.iq-field select:focus{border-color:#2563eb}.iq-field textarea{resize:vertical;min-height:88px}.iq-field .iq-product{display:flex;align-items:center;padding:10px 14px;border:1.5px dashed #cbd5e1;border-radius:8px;background:#f8fafc;color:#2563eb;font-weight:600;font-size:.9rem}.iq-opt{display:inline-flex;align-items:center;gap:6px;font-size:.9rem;color:#334155;margin-right:14px}.iq-opt input{width:auto}.iq-submit{grid-column:1/-1;padding:13px 0;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;border:none;border-radius:10px;font-size:1rem;font-weight:700;cursor:pointer;transition:all .25s}.iq-submit:hover{transform:translateY(-2px);box-shadow:0 8px 25px rgba(37,99,235,.35)}.iq-submit:disabled{opacity:.6;cursor:not-allowed;transform:none}.iq-empty{padding:24px;text-align:center;color:#94a3b8;font-size:.9rem}.iq-overlay{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,.45);z-index:99999;display:flex;align-items:center;justify-content:center;animation:iqFade .2s ease}.iq-box{background:#fff;border-radius:16px;padding:28px 32px 24px;width:360px;box-shadow:0 20px 60px rgba(0,0,0,.2);text-align:center;animation:iqScale .25s ease}.iq-box h3{margin:0 0 6px;font-size:1rem;font-weight:700;color:#1e293b}.iq-box p{margin:0 0 18px;font-size:.85rem;color:#94a3b8}.iq-box .iq-img{margin-bottom:14px}.iq-box .iq-img img{height:44px;border-radius:8px;cursor:pointer;border:1px solid #e2e8f0}.iq-box input{width:100%;padding:12px 16px;border:1.5px solid #e2e8f0;border-radius:10px;font-size:.95rem;text-align:center;outline:none;box-sizing:border-box;letter-spacing:4px}.iq-box input:focus{border-color:#2563eb;box-shadow:0 0 0 3px rgba(37,99,235,.1)}.iq-box .iq-actions{display:flex;gap:10px;margin-top:16px}.iq-box .iq-actions button{flex:1;padding:10px;border-radius:10px;font-size:.9rem;font-weight:600;cursor:pointer;border:none;transition:all .2s}.iq-cancel{background:#f1f5f9;color:#64748b}.iq-confirm{background:#2563eb;color:#fff}.iq-confirm:hover{background:#1d4ed8}.iq-form-box{width:440px;text-align:left;max-height:90vh;overflow:auto;padding:24px}.iq-form-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}.iq-form-head h3{margin:0;font-size:1.15rem}.iq-close{background:#f1f5f9;border:none;width:30px;height:30px;border-radius:50%;font-size:1.1rem;color:#64748b;cursor:pointer;line-height:1}.iq-close:hover{background:#e2e8f0}button[data-inquiry]{cursor:pointer;background:none;border:none;padding:0;margin:0;font-family:inherit;font-size:inherit;font-weight:inherit;color:inherit;line-height:inherit;letter-spacing:inherit}@keyframes iqFade{from{opacity:0}to{opacity:1}}@keyframes iqScale{from{opacity:0}to{opacity:1;transform:scale(1)}}.iq-consent label{display:flex;align-items:flex-start;gap:8px;font-weight:400;font-size:.82rem;line-height:1.55;color:#64748b;cursor:pointer}.iq-consent input[type=checkbox]{width:auto;margin:3px 0 0;flex:0 0 auto;accent-color:#2563eb}.iq-consent a{color:#2563eb;text-decoration:none}.iq-consent a:hover{text-decoration:underline}@media(max-width:480px){.iq-box{width:88%;max-width:340px}.iq-form-box{width:92%}.iq-form{grid-template-columns:1fr 1fr}.iq-field.iq-full{grid-column:1/-1}}';
  var s = document.createElement('style');
  s.id = 'iqStyle';
  s.textContent = css;
  document.head.appendChild(s);
}
/* 内建表单配置（无后端，字段固定） */
function loadForm(formId){
  if (formCache[formId]) return Promise.resolve(formCache[formId]);
  var cfg = {
    submit_btn_text: '提交咨询',
    fields: [
      { field_type:'text', field_name:'name',  label:'您的姓名',  placeholder:'请输入您的姓名', required:true },
      { field_type:'tel',  field_name:'phone', label:'联系电话',  placeholder:'手机号或微信号', required:true },
      { field_type:'text', field_name:'area',  label:'面积/区域', placeholder:'如：浦东张江 200㎡ 办公室', required:false },
      { field_type:'textarea', field_name:'message', label:'需求描述', placeholder:'植物种类、数量、租期、预算等（选填）', required:false }
    ]
  };
  formCache[formId] = cfg;
  return Promise.resolve(cfg);
}
function buildField(f){
  var ft = f.field_type || 'text';
  var req = f.required ? ' <span style="color:#ef4444">*</span>' : '';
  var label = '<label>' + esc(f.label) + req + '</label>';
  var ph = f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : '';
  var full = (ft === 'textarea' || ft === 'select' || ft === 'radio' || ft === 'checkbox');
  var cls = full ? ' class="iq-full"' : '';
  var inner = '';
  if (ft === 'textarea') {
    inner = '<textarea name="' + esc(f.field_name) + '"' + ph + (f.required ? ' required' : '') + '></textarea>';
  } else if (ft === 'select') {
    var opts = String(f.options || '').split('\n');
    inner = '<select name="' + esc(f.field_name) + '"' + (f.required ? ' required' : '') + '><option value="">请选择</option>';
    for (var i = 0; i < opts.length; i++) {
      var o = opts[i].trim();
      if (!o) continue;
      inner += '<option value="' + esc(o) + '">' + esc(o) + '</option>';
    }
    inner += '</select>';
  } else if (ft === 'radio' || ft === 'checkbox') {
    var rOpts = String(f.options || '').split('\n');
    for (var j = 0; j < rOpts.length; j++) {
      var ro = rOpts[j].trim();
      if (!ro) continue;
      inner += '<label class="iq-opt"><input type="' + (ft === 'radio' ? 'radio' : 'checkbox') + '" name="' + esc(f.field_name) + '" value="' + esc(ro) + '"> ' + esc(ro) + '</label>';
    }
  } else {
    var t = 'text';
    if (ft === 'tel') t = 'tel';
    else if (ft === 'email') t = 'email';
    else if (ft === 'number') t = 'number';
    inner = '<input type="' + t + '" name="' + esc(f.field_name) + '"' + ph + (f.required ? ' required' : '') + '>';
  }
  return '<div class="iq-field' + cls + '">' + label + inner + '</div>';
}
function buildForm(form, productName, showProduct){
  var h = '<form class="iq-form">';
  if (showProduct && productName) {
    h += '<div class="iq-field iq-full"><label>咨询产品</label><div class="iq-product"><input type="hidden" name="product_name" value="' + esc(productName) + '"><span>' + esc(productName) + '</span></div></div>';
  }
  var fields = form.fields || [];
  for (var i = 0; i < fields.length; i++) {
    h += buildField(fields[i]);
  }
  var btn = form.submit_btn_text || '提交咨询';
  h += '<div class="iq-field iq-full iq-consent"><label><input type="checkbox" class="iq-consent-box"> 我已阅读并同意<a href="' + relRoot() + 'privacy/" target="_blank" rel="noopener">《隐私政策》</a>，同意按该政策处理我提交的联系信息</label></div>';
  h += '<button type="submit" class="iq-submit">' + esc(btn) + '</button></form>';
  return h;
}
/* 组装飞书消息并发送 */
function sendToFeishu(data){
  var lines = ['【官网询盘】老孟绿植租赁'];
  if (data.product_name) lines.push('咨询产品：' + data.product_name);
  if (data.name) lines.push('姓名：' + data.name);
  if (data.phone) lines.push('电话：' + data.phone);
  if (data.area) lines.push('面积/区域：' + data.area);
  if (data.message) lines.push('需求：' + data.message);
  lines.push('来源页面：' + document.title);
  lines.push('页面地址：' + location.href);
  var d = new Date();
  var pad = function(n){ return (n < 10 ? '0' : '') + n; };
  lines.push('提交时间：' + d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()));
  var payload = { msg_type: 'text', content: { text: lines.join('\n') } };
  return fetch(FEISHU_WEBHOOK, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then(function(r){ return r.json(); }).then(function(res){
    if (!res || (res.code !== 0 && res.StatusCode !== 0)) throw new Error(res && (res.msg || res.StatusMessage) || 'feishu-error');
  });
}
function bindSubmit(formEl, formId, productName){
  if (!formEl || formEl.__iqBound) return;
  formEl.__iqBound = true;
  var submitBtn = formEl.querySelector('.iq-submit');
  formEl.onsubmit = function(e){
    e.preventDefault();
    var consent = formEl.querySelector('.iq-consent-box');
    if (consent && !consent.checked) {
      alert('请先阅读并勾选《隐私政策》后再提交');
      consent.focus();
      return false;
    }
    var btn = submitBtn;
    btn.disabled = true;
    btn.textContent = '提交中...';
    var data = { product_name: productName || '' };
    var fd = new FormData(formEl);
    fd.forEach(function(v, k){ data[k] = String(v); });
    if (!data.product_name) delete data.product_name;
    sendToFeishu(data)
      .then(function(){
        alert('提交成功，我们将尽快与您联系！也可直接拨打 13764427878');
        formEl.reset();
        btn.disabled = false;
        btn.textContent = formEl.__iqBtnText || '提交咨询';
        var modal = document.getElementById('iqModal');
        if (modal) modal.remove();
      })
      .catch(function(){
        alert('提交失败，请直接电话联系：13764427878（孟先生）');
        btn.disabled = false;
        btn.textContent = formEl.__iqBtnText || '提交咨询';
      });
    return false;
  };
  formEl.__iqBtnText = submitBtn ? submitBtn.textContent : '提交咨询';
}
function openInquiryModal(formId, productName){
  ensureStyle();
  loadForm(formId).then(function(form){
    var overlay = document.createElement('div');
    overlay.className = 'iq-overlay';
    overlay.id = 'iqModal';
    overlay.onclick = function(e){ if (e.target === overlay) closeInquiryModal(); };
    overlay.innerHTML = '<div class="iq-box iq-form-box"><div class="iq-form-head"><h3>在线询价</h3><button class="iq-close" onclick="window.__iqCloseModal()">&times;</button></div><div class="iq-form-body"></div></div>';
    document.body.appendChild(overlay);
    var body = overlay.querySelector('.iq-form-body');
    body.innerHTML = buildForm(form, productName, true);
    bindSubmit(body.querySelector('.iq-form'), formId, productName);
  }).catch(function(){
    alert('表单加载失败，请直接电话联系：13764427878');
  });
}
window.__iqCloseModal = function(){
  var el = document.getElementById('iqModal');
  if (el) el.remove();
};
function closeInquiryModal(){
  var el = document.getElementById('iqModal');
  if (el) el.remove();
}
function renderEmbed(container){
  var formId = container.getAttribute('data-form-id') || 'default';
  var productName = container.getAttribute('data-product-name') || '';
  loadForm(formId).then(function(form){
    container.innerHTML = buildForm(form, productName, true);
    bindSubmit(container.querySelector('.iq-form'), formId, productName);
  }).catch(function(){
    container.innerHTML = '<div class="iq-empty">表单加载失败，请直接电话联系：13764427878</div>';
  });
}
function init(){
  ensureStyle();
  document.querySelectorAll('[data-inquiry-embed]').forEach(function(el){ renderEmbed(el); });
  document.addEventListener('click', function(e){
    var btn = e.target.closest('[data-inquiry]');
    if (!btn) return;
    var formId = btn.getAttribute('data-form-id') || 'default';
    var name = btn.getAttribute('data-product-name') || '';
    e.preventDefault();
    openInquiryModal(formId, name);
  });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
})();

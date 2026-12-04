"""Builds each client's live app from their branded demo in /preview/<demo>/.
Run from anywhere: python3 apps/leads/tools/build.py
The demos stay as sales demos (sample data, localStorage). The apps here use the real API."""
import json, os, re, shutil
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
LM = os.path.dirname(os.path.dirname(APP))
T = json.load(open(os.path.join(APP, 'tenants.json')))['tenants']

LOGIN_CSS = """
/* sign in */
.gate{position:fixed;inset:0;z-index:80;background:var(--paper);display:flex;align-items:center;justify-content:center;padding:24px}
.gate[hidden]{display:none!important}
.gate form{width:100%;max-width:360px;background:var(--surface);border-radius:var(--r);box-shadow:var(--shadow);padding:28px 24px;display:grid;gap:14px}
.gate img{max-width:170px;max-height:64px;width:auto;height:auto;margin:0 auto 6px;display:block}
.gate h1{font-size:26px;text-align:center}
.gate p{margin:0;color:var(--ink-3);font-size:14px;text-align:center}
.gate .err{color:var(--red);font-size:14px;min-height:20px;text-align:center}
.gate .btn{justify-content:center;padding:13px 16px}
.loading{position:fixed;inset:0;z-index:70;background:var(--paper);display:flex;align-items:center;justify-content:center;color:var(--ink-3)}
.loading[hidden]{display:none!important}
.linkbtn{border:0;background:none;padding:0;color:var(--ink-3);text-decoration:underline;font-size:13px}
.note.sys{border-left-color:var(--line-2);color:var(--ink-2)}
.extra{margin:8px 0 0;font-size:13px;color:var(--ink-2)}.extra b{font-weight:600}
.offline{position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:90;background:var(--amber-l);color:var(--amber);border-radius:999px;padding:6px 14px;font-size:13px;font-weight:600}
"""

def gate_html(t, logo_w, logo_h):
    return f"""<div class="loading" id="loading">Loading</div>
<div class="gate" id="gate" hidden>
  <form id="loginF" autocomplete="on">
    <img src="/{t['id']}/logo.png" alt="{t['brand']}" width="{logo_w}" height="{logo_h}">
    <h1>Sign in</h1>
    <p>{t['short']} Leads</p>
    <label class="fl">Email<input name="email" type="email" autocomplete="username" required></label>
    <label class="fl">Password<input name="password" type="password" autocomplete="current-password" required></label>
    <div class="err" id="loginErr" role="alert"></div>
    <button class="btn" type="submit">Sign in</button>
    <p>Forgotten your password? Ask Luke at Latitude Marketing for a new link.</p>
  </form>
</div>
<div class="offline" id="offline" hidden>Offline. Changes will not save until you reconnect.</div>
"""

API_JS = r"""
const TENANT='__TENANT__';
let S=[],ME=null,pending=0,lastIds=null;
async function api(m,b,url){const r=await fetch(url||'/api/leads',{method:m,headers:{'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',body:b?JSON.stringify(b):undefined});
  if(r.status===401&&!url){showLogin();throw new Error('signed out')}const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.error||('HTTP '+r.status)),{status:r.status});return j}
function merge(server){const cur=byId(server.id);if(cur){Object.keys(cur).forEach(k=>{if(!(k in server))delete cur[k]});Object.assign(cur,server);return cur}S.unshift(server);return server}
function save(l,payload){pending++;return api('PATCH',{id:l.id,...payload}).then(r=>{merge(r.lead);renderAll(false);if(openId===l.id&&!document.activeElement.closest('.drawer'))openLead(l.id)}).catch(e=>{if(e.message!=='signed out')toast('Could not save that change. Check your connection and try again.')}).finally(()=>pending--)}
async function refresh(quiet){if(pending||!ME)return;try{const r=await api('GET');if(pending)return;
  const ids=new Set(r.leads.map(l=>l.id));const fresh=lastIds?r.leads.filter(l=>!lastIds.has(l.id)&&l.status==='new'):[];lastIds=ids;
  S=S.filter(l=>ids.has(l.id));r.leads.forEach(merge);S.sort((a,b)=>b.created-a.created);
  if(!(openId&&document.activeElement&&document.activeElement.closest('.drawer')))renderAll(false);
  if(fresh.length&&!quiet)toast(fresh.length===1?`New enquiry: ${fresh[0].name}, ${fresh[0].job.toLowerCase()}${fresh[0].suburb&&fresh[0].suburb!=='Not given'?' in '+fresh[0].suburb:''}`:`${fresh.length} new enquiries`,fresh.length===1?fresh[0].id:null);
  $('#offline').hidden=true}catch(e){if(e.message!=='signed out'&&!navigator.onLine)$('#offline').hidden=false}}
function firstName(){return String(ME&&ME.name||'').split(' ')[0]||'there'}
function showLogin(){ME=null;$('#loading').hidden=true;$('#gate').hidden=false;setTimeout(()=>$('#loginF [name=email]').focus(),50)}
async function boot(){try{const me=await api('GET',null,'/api/auth');if(me.tenant!==TENANT){showLogin();return}ME=me}catch(e){showLogin();return}
  $('#gate').hidden=true;await refresh(true);$('#loading').hidden=true;renderAll()}
$('#loginF').addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.target);const btn=e.target.querySelector('button');btn.disabled=true;$('#loginErr').textContent='';
  try{await api('POST',{action:'login',tenant:TENANT,email:f.get('email'),password:f.get('password')},'/api/auth');e.target.reset();$('#loading').hidden=false;await boot()}
  catch(err){$('#loginErr').textContent=err.message&&!/^HTTP/.test(err.message)?err.message:'Could not sign in. Try again.'}finally{btn.disabled=false}});
async function signOut(){try{await api('POST',{action:'logout'},'/api/auth')}catch(e){}S=[];lastIds=null;closeDrawer();showLogin()}
const EV={call:'Called',text:'Texted',email:'Emailed',enquiry:'Enquiry received',added:'Added by hand',sms:'Text sent'};
const STG=Object.fromEntries(STAGES);
function timeline(l){const who=b=>b&&ME&&b!==ME.email?' ('+b.split('@')[0]+')':'';
  return [...(l.notes||[]).map(n=>({at:n.at,text:n.text+who(n.by)})),...(l.activity||[]).map(a=>({at:a.at,sys:1,text:(a.type==='stage'?'Moved to '+(STG[a.text]||a.text):a.type==='sms'?(a.text||EV.sms):(EV[a.type]||a.type))+who(a.by)}))].sort((a,b)=>b.at-a.at)}
"""

def build(t):
    demo = os.path.join(LM, 'preview', t['demo'])
    s = open(os.path.join(demo, 'index.html')).read()
    out = os.path.join(APP, t['id']); os.makedirs(out, exist_ok=True)
    for f in ('logo.png', 'mark.png'): shutil.copy(os.path.join(demo, f), os.path.join(out, f))
    lw, lh = Image.open(os.path.join(out, 'logo.png')).size

    def r(a, b, n=1, regex=False):
        nonlocal s
        if regex:
            s2, k = re.subn(a, lambda m: b, s, flags=re.S)
            assert k == n, (t['id'], a[:60], k); s = s2
        else:
            assert s.count(a) == n, (t['id'], a[:80], s.count(a)); s = s.replace(a, b)

    navy = re.search(r'--navy:(#[0-9A-Fa-f]{6})', s).group(1)
    # head
    r(r'<title>.*?</title>', f"<title>{t['short']} Leads</title>", regex=True)
    r('<meta name="theme-color"', f'<link rel="manifest" href="/{t["id"]}/manifest.webmanifest">\n<link rel="apple-touch-icon" href="/{t["id"]}/icon-180.png">\n<link rel="icon" href="/{t["id"]}/icon-192.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="{t["short"]} Leads">\n<meta name="theme-color"')
    r('@media (prefers-reduced-motion:reduce)', LOGIN_CSS + '@media (prefers-reduced-motion:reduce)')
    r('min-height:calc(100vh - 40px)', 'min-height:100vh')
    # demo bar out, sign in in
    r(r'<div class="demo" role="note">.*?</div>\n', gate_html(t, lw, lh), regex=True)
    r('src="logo.png"', f'src="/{t["id"]}/logo.png"', 2)
    r('src="mark.png"', f'src="/{t["id"]}/mark.png"', 1)
    r(r'<div class="side-foot">Enquiries from (.*?) land here automatically.</div>',
      '<div class="side-foot">Website enquiries land here automatically.<br><button class="linkbtn" type="button" data-signout>Sign out</button></div>', regex=True)
    # data layer
    r(r"const KEY='[^']*';\n", '', regex=True)
    r(r"const SAMPLES=.*?function save\(\)\{[^\n]*\n", API_JS.replace('__TENANT__', t['id']).lstrip('\n'), regex=True)
    r("<h1>G'day, " + t['owner'] + "</h1>", "<h1>G'day, ${esc(firstName())}</h1>")
    r("<div class=\"sub\">Where your work comes from and how much you win</div></div></div>",
      "<div class=\"sub\">Where your work comes from and how much you win</div></div><button class=\"linkbtn\" type=\"button\" data-signout>Sign out</button></div>")
    # drawer: timeline + extra form fields
    r("${l.message?`<div class=\"sec\"><h3>Their message</h3><div class=\"msg\">${esc(l.message)}</div></div>`:''}",
      "${l.message||l.extra?`<div class=\"sec\"><h3>Their message</h3>${l.message?`<div class=\"msg\">${esc(l.message)}</div>`:''}${l.extra?Object.entries(l.extra).map(([k,v])=>`<div class=\"extra\"><b>${esc(k.replace(/_/g,' '))}:</b> ${esc(v)}</div>`).join(''):''}</div>`:''}")
    r("<h3>Notes</h3>${(l.notes||[]).slice().reverse().map(n=>`<div class=\"note\">",
      "<h3>Notes and activity</h3>${timeline(l).map(n=>`<div class=\"note${n.sys?' sys':''}\">")
    r("const upd=(f,v)=>{l[f]=v;save();renderAll(false)};", "const upd=(f,v)=>{l[f]=v;renderAll(false);save(l,{set:{[f]:v}})};")
    r("(l.notes??=[]).push({at:Date.now(),text:t.slice(0,300)});save();openLead(id);renderAll(false)",
      "(l.notes??=[]).push({at:Date.now(),text:t.slice(0,300)});openLead(id);renderAll(false);save(l,{note:t.slice(0,300)})")
    r("function setStage(l,k){const was=l.status;l.status=k;if(k!=='new'&&!l.firstContact)l.firstContact=Date.now();if(k==='quoted'&&!l.followUp)l.followUp=ymd(Date.now()+2*DAY);save();",
      "function setStage(l,k){const was=l.status;l.status=k;if(k!=='new'&&!l.firstContact)l.firstContact=Date.now();if(k==='quoted'&&!l.followUp)l.followUp=ymd(Date.now()+2*DAY);save(l,{set:{status:k,firstContact:l.firstContact,followUp:l.followUp}});")
    # add lead, remove demo buttons
    r(r"function addLead\(o\)\{[^\n]*\n", "function addLead(o){pending++;return api('POST',{lead:o}).then(r=>{merge(r.lead);lastIds&&lastIds.add(r.lead.id);renderAll(false);return r.lead}).catch(e=>{if(e.message!=='signed out')toast('Could not add that lead. Check your connection.')}).finally(()=>pending--)}\n", regex=True)
    r(r"\$\('#simBtn'\).*?toast\('Demo reset'\)\}\);\n", '', regex=True)
    # logging calls, texts, emails
    r(r"const c=e\.target\.closest\('\[data-contact\]'\);if\(c\)\{[^\n]*\n",
      "const c=e.target.closest('[data-contact]');if(c){const l=byId(c.dataset.contact);if(l){const h=c.getAttribute('href')||'';const ev=h.startsWith('tel:')?'call':h.startsWith('sms:')?'text':'email';const wasNew=l.status==='new';if(wasNew){l.status='contacted';l.firstContact=Date.now();if(!l.followUp)l.followUp=ymd(Date.now()+DAY)}\n"
      "      save(l,wasNew?{event:ev,set:{status:'contacted',firstContact:l.firstContact,followUp:l.followUp}}:{event:ev});setTimeout(()=>{renderAll();if(openId===l.id)openLead(l.id)},300)}return}\n"
      "  if(e.target.closest('[data-signout]')){signOut();return}\n", regex=True)
    # boot + sync
    r(r"setInterval\(\(\)=>\{document\.querySelectorAll\('\[data-tick\]'\)(.*?)\n\s*renderAll\(\);\n",
      "setInterval(()=>{document.querySelectorAll('[data-tick]').forEach(el=>{el.firstChild.textContent=ago(Date.now()-(+el.dataset.tick))})},30000);\n"
      "setInterval(()=>{if(!document.hidden)refresh()},20000);\n"
      "document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});\n"
      "addEventListener('online',()=>{$('#offline').hidden=true;refresh()});addEventListener('offline',()=>{$('#offline').hidden=false});\n"
      "if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});\n"
      "boot();\n", regex=True)
    for bad in ('save()', 'localStorage', 'sample()', 'Demo', 'simBtn'):
        assert bad not in s, (t['id'], bad)
    open(os.path.join(out, 'index.html'), 'w').write(s)

    # PWA icons and manifest
    mark = Image.open(os.path.join(out, 'mark.png')).convert('RGBA')
    for size in (180, 192, 512):
        bg = Image.new('RGBA', (size, size), '#FFFFFF')
        m = mark.resize((int(size * .78), int(size * .78)), Image.LANCZOS)
        bg.paste(m, ((size - m.size[0]) // 2, (size - m.size[1]) // 2), m)
        bg.convert('RGB').save(os.path.join(out, f'icon-{size}.png'))
    json.dump({'name': f"{t['brand']} Leads", 'short_name': f"{t['short']} Leads", 'start_url': f"/{t['id']}", 'scope': f"/{t['id']}",
               'display': 'standalone', 'background_color': '#FFFFFF', 'theme_color': navy,
               'icons': [{'src': f"/{t['id']}/icon-192.png", 'sizes': '192x192', 'type': 'image/png'},
                         {'src': f"/{t['id']}/icon-512.png", 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any maskable'}]},
              open(os.path.join(out, 'manifest.webmanifest'), 'w'), indent=1)
    print('built', t['id'])

for t in T: build(t)

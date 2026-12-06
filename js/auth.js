/* FreeArt — login e cadastro (somente no navegador).
   As contas ficam no localStorage deste navegador; não existe servidor.
   A senha nunca é guardada em texto: guardamos um "hash" (PBKDF2 + sal) quando o navegador permite. */
(() => {
  const ACC_KEY = 'freeart-accounts-v1';
  const SES_KEY = 'freeart-session-v1';
  const RESERVED = ['lucassilva', 'thiagoramos', 'carlasa', 'ottobarbosa', 'marianatavares', 'freeart', 'admin', 'suporte'];
  const COLORS = ['#c2410c', '#0f766e', '#7b2d8b', '#1d4ed8', '#a16207', '#be185d'];
  const root = document.documentElement;

  /* ---------- armazenamento (com try/catch: pode estar bloqueado) ---------- */
  const readAcc = () => { try { return JSON.parse(localStorage.getItem(ACC_KEY) || '{}') || {}; } catch { return {}; } };
  const writeAcc = a => { try { localStorage.setItem(ACC_KEY, JSON.stringify(a)); return true; } catch { return false; } };
  const readSes = () => { try { return sessionStorage.getItem(SES_KEY) || localStorage.getItem(SES_KEY); } catch { return null; } };
  const writeSes = (h, keep) => {
    try { sessionStorage.removeItem(SES_KEY); localStorage.removeItem(SES_KEY);
      (keep ? localStorage : sessionStorage).setItem(SES_KEY, h); } catch {}
  };
  const clearSes = () => { try { sessionStorage.removeItem(SES_KEY); localStorage.removeItem(SES_KEY); } catch {} };

  /* ---------- senha: hash ---------- */
  const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  async function hashPw(pw, salt) {
    if (window.crypto && crypto.subtle) {
      const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
      const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 100000,
        salt: new TextEncoder().encode(salt) }, key, 256);
      return 'p1:' + hex(bits);
    }
    let h = 2166136261;                       // plano B simples (só se o navegador não tiver crypto.subtle)
    for (const c of salt + pw) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    return 'f1:' + h.toString(16);
  }
  const newSalt = () => hex(crypto.getRandomValues ? crypto.getRandomValues(new Uint8Array(12)) : new Uint8Array(12).map(() => Math.random() * 255));

  /* ---------- contas prontas para a apresentação ---------- */
  const SEEDS = {
    ottobarbosa: { name: 'Otto Barbosa', email: 'otto@freeart.com', pw: 'Otto@2026' },
    marianatavares: { name: 'Mariana Tavares', email: 'mariana@freeart.com', pw: 'Mariana@2026' }
  };
  async function ensureSeeds() {
    const acc = readAcc(); let changed = false;
    for (const [h, s] of Object.entries(SEEDS)) {
      if (acc[h]) continue;
      const salt = newSalt();
      acc[h] = { name: s.name, email: s.email, salt, hash: await hashPw(s.pw, salt), birth: '', created: 0, demo: true };
      changed = true;
    }
    if (changed) writeAcc(acc);
  }

  /* ---------- estado da sessão ---------- */
  const accounts = readAcc();
  const ses = readSes();
  const user = ses && accounts[ses] ? { handle: ses, ...accounts[ses] } : null;
  window.FA_AUTH = { user, accounts: () => { const o = {}; Object.entries(readAcc()).forEach(([h, v]) => { o[h] = { name: v.name, birth: v.birth }; }); return o; }, colorFor: h => COLORS[[...h].reduce((s, c) => s + c.charCodeAt(0), 0) % COLORS.length] };
  const locked = !user;
  if (locked) root.classList.add('auth-locked');

  window.FA_AUTH.logout = () => { clearSes(); location.hash = '#/'; location.reload(); };

  /* ---------- tela (só roda se o HTML da tela existir) ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    const gate = document.getElementById('authGate');
    if (!gate) return;
    gate.hidden = !locked;
    if (!locked) return;

    const $ = id => document.getElementById(id);
    const views = { welcome: $('authWelcome'), login: $('authLogin'), register: $('authRegister') };
    const titles = { welcome: ['Sua arte,', 'agora.'], login: ['Entrar no', 'FreeArt'], register: ['Criar sua', 'conta'] };

    function show(name) {
      Object.entries(views).forEach(([k, el]) => { el.hidden = k !== name; });
      const [a, b] = titles[name];
      $('authTitle').innerHTML = '';
      $('authTitle').append(a, document.createElement('br'), b);
      document.title = name === 'welcome' ? 'FreeArt — entrar' : (name === 'login' ? 'Entrar — FreeArt' : 'Criar conta — FreeArt');
      const first = views[name].querySelector('input, button, a');
      if (name !== 'welcome' && first) first.focus();
      ['loginErr', 'regErr'].forEach(i => { $(i).textContent = ''; });
    }
    gate.querySelectorAll('[data-auth-go]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); show(b.dataset.authGo); }));

    /* mostrar/ocultar senha */
    gate.querySelectorAll('[data-auth-eye]').forEach(b => b.addEventListener('click', () => {
      const inp = $(b.dataset.authEye), on = inp.type === 'password';
      inp.type = on ? 'text' : 'password';
      b.setAttribute('aria-label', on ? 'Ocultar senha' : 'Mostrar senha');
      b.setAttribute('aria-pressed', String(on));
      b.querySelector('i').className = 'bi ' + (on ? 'bi-eye-slash' : 'bi-eye');
    }));

    const enter = (handle, keep) => { writeSes(handle, keep); location.hash = '#/'; location.reload(); };
    const busy = (btn, on) => { btn.disabled = on; btn.dataset.txt = btn.dataset.txt || btn.textContent; btn.textContent = on ? 'Aguarde…' : btn.dataset.txt; };

    /* ---------- entrar ---------- */
    $('authLoginForm').addEventListener('submit', async e => {
      e.preventDefault();
      const err = $('loginErr'), btn = $('loginBtn'), id = $('loginId').value.trim().toLowerCase().replace(/^@/, ''), pw = $('loginPw').value;
      err.textContent = '';
      if (!id || !pw) { err.textContent = 'Preencha o e-mail (ou @usuário) e a senha.'; return; }
      await ensureSeeds();
      const acc = readAcc();
      const handle = acc[id] ? id : Object.keys(acc).find(h => acc[h].email === id);
      busy(btn, true);
      try {
        const ok = handle && (await hashPw(pw, acc[handle].salt)) === acc[handle].hash;
        if (!ok) { err.textContent = 'E-mail/usuário ou senha incorretos.'; $('loginPw').value = ''; $('loginPw').focus(); busy(btn, false); return; }
        enter(handle, $('loginKeep').checked);
      } catch { err.textContent = 'Não foi possível entrar agora. Tente de novo.'; busy(btn, false); }
    });

    /* ---------- cadastrar ---------- */
    $('authRegForm').addEventListener('submit', async e => {
      e.preventDefault();
      const err = $('regErr'), btn = $('regBtn');
      const name = $('regName').value.trim().replace(/\s+/g, ' ');
      const handle = $('regHandle').value.trim().toLowerCase().replace(/^@/, '');
      const email = $('regEmail').value.trim().toLowerCase();
      const birth = $('regBirth').value, pw = $('regPw').value, pw2 = $('regPw2').value;
      const acc = readAcc();
      const fail = (msg, id) => { err.textContent = msg; $(id).focus(); };
      err.textContent = '';
      if (name.length < 2 || name.length > 40) return fail('Escreva seu nome artístico (2 a 40 letras).', 'regName');
      if (!/^[a-z0-9_]{3,15}$/.test(handle)) return fail('O @usuário deve ter de 3 a 15 caracteres: letras sem acento, números ou _.', 'regHandle');
      if (RESERVED.includes(handle) || acc[handle]) return fail('Esse @usuário já está em uso. Escolha outro.', 'regHandle');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail('Digite um e-mail válido.', 'regEmail');
      if (Object.values(acc).some(a => a.email === email)) return fail('Já existe uma conta com esse e-mail. Tente entrar.', 'regEmail');
      if (birth) {
        const d = new Date(birth + 'T00:00:00'), age = (Date.now() - d) / 31557600000;
        if (isNaN(d) || age < 0 || age > 120) return fail('Confira a data de nascimento.', 'regBirth');
      }
      if (pw.length < 8) return fail('A senha precisa ter pelo menos 8 caracteres.', 'regPw');
      if (pw !== pw2) return fail('As senhas não são iguais.', 'regPw2');
      busy(btn, true);
      try {
        const salt = newSalt();
        acc[handle] = { name, email, salt, hash: await hashPw(pw, salt), birth: birth ? birth.split('-').reverse().join('/') : '', created: Date.now() };
        if (!writeAcc(acc)) { err.textContent = 'Seu navegador bloqueou o armazenamento. Libere os dados do site para criar a conta.'; busy(btn, false); return; }
        enter(handle, true);
      } catch { err.textContent = 'Não foi possível criar a conta agora. Tente de novo.'; busy(btn, false); }
    });

    $('regHandle').addEventListener('input', e => { e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9_@]/g, ''); });
    ensureSeeds();
    show('welcome');
  });
})();

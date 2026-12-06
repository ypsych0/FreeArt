(() => {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;

  /* ================= Tema claro/escuro ================= */
  const btn = $('themeToggle');
  const store = {
    get(){ try { return localStorage.getItem('freeart-theme'); } catch { return null; } },
    set(v){ try { localStorage.setItem('freeart-theme', v); } catch {} }
  };
  const applyTheme = (t) => {
    root.dataset.theme = t; root.dataset.bsTheme = t;
    btn.setAttribute('aria-checked', String(t === 'dark'));
    $('themeLabel').textContent = t === 'dark' ? 'Escuro' : 'Claro';
    $('themeIcon').className = 'bi ' + (t === 'dark' ? 'bi-moon-stars-fill' : 'bi-sun-fill');
  };
  const initial = store.get() || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(initial);
  btn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next); store.set(next);
  });

  /* ================= Abas do compositor (acessibilidade) ================= */
  document.querySelectorAll('#postTabs [data-bs-toggle="tab"]').forEach(t =>
    t.addEventListener('shown.bs.tab', () => {
      document.querySelectorAll('#postTabs .nav-link').forEach(n => n.setAttribute('aria-selected', n === t));
    }));

  /* ================= Artistas (dados de exemplo) ================= */
  const AUTH = window.FA_AUTH || {};
  const ME = AUTH.user ? AUTH.user.handle : 'ottobarbosa';   // quem está logado (sem login a tela de entrada cobre o site)
  const KS = AUTH.user ? '-' + ME : '';                       // cada conta guarda seus dados separados
  const SPEC_ICONS = {
    'Pintura': 'bi-brush', 'Design': 'bi-vector-pen', 'Música': 'bi-music-note-beamed',
    'Vídeo': 'bi-camera-video', 'Comédia': 'bi-emoji-laughing', 'Literatura': 'bi-book', 'Entusiasta': 'bi-compass', 'Contratante': 'bi-briefcase'
  };
  const initialsOf0 = name => name.trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();
  const users = {
    lucassilva: { name: 'Lucas Silva', initials: 'LS', color: '#7b2d8b', banner: 'linear-gradient(135deg,#341539,#a63d8f 60%,#f5b971)', spec: 'Entusiasta',
      bio: 'Usuário comum em busca de novos tipos de entretenimento e conhecimento nesta rede social.', loc: 'Rio de Janeiro, RJ', birth: '14/03/1998', followers: 482, following: 197, online: true, followed: false },
    thiagoramos: { name: 'Thiago Ramos', initials: 'TR', color: '#2c5364', photoUrl: 'img/thiago.jpg', banner: 'linear-gradient(135deg,#0f2027,#2c5364 60%,#f08bb0)', spec: 'Pintura',
      bio: 'Pintor de quadros em acrílica e óleo. Cores vivas, bichos e cenas do dia a dia.', loc: 'Niterói, RJ', birth: '02/09/1994', followers: 1320, following: 240, online: true, followed: false },
    carlasa: { name: 'Carla Sá', initials: 'CS', color: '#a63d8f', photoUrl: 'img/carla.jpg', banner: 'linear-gradient(135deg,#1b1b2f,#a63d8f 60%,#f5b971)', spec: 'Música',
      bio: 'Cantora e compositora. Violão, maré e rascunhos de domingo.', loc: 'Salvador, BA', birth: '21/06/1996', followers: 864, following: 312, online: true, followed: false },
    ottobarbosa: { name: 'Otto Barbosa', initials: 'OB', color: '#5b2a86', photoUrl: 'img/otto.jpg', banner: 'linear-gradient(135deg,#1b1b2f,#d9480f 60%,#f5b971)', spec: 'Comédia',
      bio: 'Palhaço e artista de circo. Malabares, risada e muita alegria no picadeiro.', loc: 'Belo Horizonte, MG', birth: '08/11/1999', followers: 2105, following: 98, online: false, followed: false }
  };
  users.marianatavares = { name: 'Mariana Tavares', initials: 'MT', color: '#0f766e', photoUrl: 'img/mariana.jpg', banner: 'linear-gradient(135deg,#0f2027,#2c5364 60%,#f5b971)', spec: 'Contratante',
    bio: 'Produtora de eventos e conteúdo. Sempre em busca de artistas independentes para projetos criativos.', loc: 'Rio de Janeiro, RJ', birth: 'não informado', followers: 128, following: 240, online: true, followed: false };
  delete users.lucassilva;   // o Lucas era só o usuário de exemplo; agora todo mundo entra com a própria conta
  const newUser = (h, a) => ({ name: a.name, initials: initialsOf0(a.name), color: AUTH.colorFor(h), banner: 'linear-gradient(135deg,#341539,#a63d8f 60%,#f5b971)', spec: 'Entusiasta',
    bio: 'Novo por aqui no FreeArt. Edite seu perfil para contar sua história.', loc: 'Brasil', birth: a.birth || 'não informado', followers: 0, following: 0, online: false, followed: false });
  Object.entries(AUTH.accounts ? AUTH.accounts() : {}).forEach(([h, a]) => { if (!users[h]) users[h] = newUser(h, a); });
  if (AUTH.user) users[ME].online = true;
  const fmt = n => n.toLocaleString('pt-BR');
  const initialsOf = name => name.trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();
  const isImg = v => typeof v === 'string' && v.startsWith('data:image/jpeg;base64,');
  const setAvatar = (el, u) => {
    const src = isImg(u.photo) ? u.photo : u.photoUrl;   // photoUrl = foto fixa dos artistas de exemplo
    if (src) { el.textContent = ''; el.style.background = `url("${src}") center/cover no-repeat`; }
    else { el.textContent = u.initials; el.style.background = u.color; }
  };
  const setBanner = (el, u) => { el.style.background = isImg(u.bannerImg) ? `url("${u.bannerImg}") center/cover no-repeat` : u.banner; };
  const worksOf = h => $('feed').querySelectorAll(`:scope > article[data-user="${h}"]`).length;

  const feed = $('feed');
  const HOME_TITLE = document.title;
  let profileHandle = null;   // null = início
  let svcMode = false;        // aba Serviços
  let notifMode = false;      // aba Notificações
  let helpMode = false;       // aba Ajuda
  let catMode = null;         // null | 'lista' | nome da categoria (aba Categorias)
  const CATS = ["Comédia", "Pintura", "Música", "Dança", "Teatro", "Literatura", "Cinema", "Fotografia", "Escultura", "Arquitetura", "Arte digital", "Caligrafia"];
  const slug = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '-');
  const tagOf = a => { const t = a.querySelector('.fa-tag.accent, .fa-tag'); return t ? t.textContent.trim() : ''; };
  let profileFilter = 'obras';

  /* ================= Curtir / repost ================= */
  const ACT_KEY = 'freeart-acts-v1';   // { chaveDoPost: { l: [quem curtiu], r: [quem repostou] } } — vale para todas as contas
  const readJSON = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? v : d; } catch { return d; } };
  const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const acts = readJSON(ACT_KEY, {});
  function paintActs(a){
    const e = acts[a.dataset.k] || {};
    [['.like-btn', 'l', 'bi-heart-fill', 'bi-heart'], ['.repost-btn', 'r', 'bi-arrow-repeat', 'bi-arrow-repeat']].forEach(([sel, f, on, off]) => {
      const b = a.querySelector(sel); if (!b) return;
      const list = e[f] || [], active = list.includes(ME);
      b.classList.toggle('active', active); b.setAttribute('aria-pressed', String(active));
      b.querySelector('.count').textContent = +(b.dataset.base || 0) + list.length;
      b.querySelector('i').className = 'bi ' + (active ? on : off);
    });
  }
  function toggleAct(b, f){
    const a = b.closest('article'), k = a.dataset.k; if (!k) return;
    const e = acts[k] = acts[k] || { l: [], r: [] }, list = e[f] = e[f] || [], i = list.indexOf(ME);
    if (i < 0) list.push(ME); else list.splice(i, 1);
    if (!e.l.length && !e.r.length) delete acts[k];
    writeJSON(ACT_KEY, acts); paintActs(a);
  }
  feed.querySelectorAll(':scope > article').forEach((a, n) => {   // chave fixa dos posts de exemplo
    a.dataset.k = 's' + n;
    a.querySelectorAll('.like-btn .count, .repost-btn .count').forEach(c => { c.closest('button').dataset.base = c.textContent; });
    paintActs(a);   // mostra as curtidas já salvas (de qualquer conta)
  });
  feed.addEventListener('click', e => {
    const like = e.target.closest('.like-btn'), rp = e.target.closest('.repost-btn');
    if (like) toggleAct(like, 'l');
    if (rp) toggleAct(rp, 'r');
    const del = e.target.closest('[data-del]');
    if (del) { pendingDel = del.closest('article'); bootstrap.Modal.getOrCreateInstance($('delModal')).show(); }
  });
  let pendingDel = null;
  $('delConfirm').addEventListener('click', () => {
    if (pendingDel && pendingDel.dataset.user === ME) {   // só dá para excluir as próprias publicações
      pendingDel.querySelectorAll('img[data-blob]').forEach(i => URL.revokeObjectURL(i.src));
      removeStored(pendingDel);
      pendingDel.remove();
      if (profileHandle) renderProfile();
      applyFilter();
      toast('Publicação excluída.');
    }
    pendingDel = null;
    bootstrap.Modal.getOrCreateInstance($('delModal')).hide();
  });
  $('delModal').addEventListener('hidden.bs.modal', () => { pendingDel = null; });

  /* ================= Publicar (as publicações ficam salvas e aparecem para todas as contas) ================= */
  const POSTS_KEY = 'freeart-posts-v1';
  let posts = Array.isArray(readJSON(POSTS_KEY, [])) ? readJSON(POSTS_KEY, []) : [];
  const savePosts = () => writeJSON(POSTS_KEY, posts);
  function removeStored(a){
    const id = a.dataset.pid; if (!id) return;
    posts = posts.filter(x => x.id !== id); savePosts();
    delete acts[a.dataset.k]; writeJSON(ACT_KEY, acts);
  }
  const agoTxt = t => {
    const m = Math.max(0, Math.floor((Date.now() - t) / 60000));
    if (m < 1) return 'agora'; if (m < 60) return 'há ' + m + ' min'; if (m < 1440) return 'há ' + Math.floor(m / 60) + ' h';
    const d = Math.floor(m / 1440); return 'há ' + d + (d === 1 ? ' dia' : ' dias');
  };
  function buildPost(r){
    const u = users[r.u]; if (!u) return null;
    const mine = r.u === ME;
    const a = document.createElement('article'); a.className = 'fa-card p-3'; a.dataset.user = r.u; a.dataset.pid = r.id; a.dataset.k = 'p' + r.id;
    a.innerHTML = `<header class="d-flex align-items-center gap-3 mb-3">
        <a href="#/perfil/${r.u}" data-user="${r.u}" class="avatar-link" tabindex="-1" aria-hidden="true"><div class="avatar"></div></a>
        <div class="flex-grow-1"><h3 class="h6 mb-0"><a class="user-link" href="#/perfil/${r.u}" data-user="${r.u}"></a></h3>
        <div class="small text-muted-fa"><span class="fa-tag accent"></span> · <time></time></div></div>
        ${mine ? `<div class="dropdown">
          <button class="action-btn" data-bs-toggle="dropdown" aria-label="Mais opções" aria-expanded="false"><i class="bi bi-three-dots" aria-hidden="true"></i></button>
          <ul class="dropdown-menu dropdown-menu-end"><li><button type="button" class="dropdown-item text-danger" data-del><i class="bi bi-trash" aria-hidden="true"></i> Excluir publicação</button></li></ul>
        </div>` : ''}
      </header>
      <p></p>
      <footer class="d-flex gap-2 mt-3 border-top pt-2" style="border-color:var(--border-color)!important">
        <button class="action-btn like-btn" aria-pressed="false" data-base="0"><i class="bi bi-heart" aria-hidden="true"></i> Curtir <span class="count">0</span></button>
        <button class="action-btn"><i class="bi bi-chat" aria-hidden="true"></i> Comentários <span>0</span></button>
        <button class="action-btn repost-btn" aria-pressed="false" data-base="0"><i class="bi bi-arrow-repeat" aria-hidden="true"></i> Repost <span class="count">0</span></button>
      </footer>`;
    setAvatar(a.querySelector('.avatar'), u);
    a.querySelector('.user-link').textContent = u.name;
    a.querySelector('.fa-tag').textContent = r.cat;
    a.querySelector('time').textContent = agoTxt(r.t);
    const para = a.querySelector(':scope > p');
    if (r.txt) para.textContent = r.txt; else para.remove();
    if (typeof r.img === 'string' && r.img.startsWith('data:image/')) {
      const box = document.createElement('div'); box.className = 'media-box is-photo';
      const im = document.createElement('img');
      im.src = r.img;
      im.alt = 'Imagem publicada por ' + u.name + (r.txt ? ': ' + r.txt.slice(0, 100) : '');
      box.appendChild(im);
      a.insertBefore(box, a.querySelector(':scope > footer'));
    }
    paintActs(a);
    return a;
  }
  // reduz a foto para caber no armazenamento do navegador (JPEG, até 1280 px)
  function fileToData(file){
    return new Promise((ok, no) => {
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => {
        const k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.82));
      };
      im.onerror = () => { URL.revokeObjectURL(url); no(new Error('img')); };
      im.src = url;
    });
  }
  $('publishBtn').addEventListener('click', async () => {
    const ta = $('postDesc');
    const txt = ta.value.trim();
    const withImg = !!pendingImg && $('tab-img').classList.contains('active');
    if (!txt && !withImg) { if ($('tab-img').classList.contains('active')) imgMsg('Escolha uma imagem ou escreva uma descrição para publicar.'); ta.focus(); return; }
    let img = null;
    if (withImg) { try { img = await fileToData(pendingImg.file); } catch { imgMsg('Não consegui ler essa imagem. Tente outra.'); return; } }
    const rec = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), u: ME, cat: $('postCat').value, txt, img, t: Date.now() };
    const a = buildPost(rec);
    posts.unshift(rec);
    const saved = savePosts();
    if (!saved) posts.shift();
    if (withImg) { clearImg(); }
    feed.prepend(a); ta.value = '';
    bootstrap.Modal.getOrCreateInstance($('composeModal')).hide();
    if (profileHandle) renderProfile();
    if (profileHandle || catMode) applyFilter();
    if (svcMode || notifMode || helpMode) location.hash = '#/';   // o post novo está no feed
    onPublished();
    toast(saved ? 'Arte publicada! Para excluir, use os três pontinhos do post.' : 'Publicada, mas o navegador está sem espaço para guardar: ela some ao recarregar.');
  });
  $('composeModal').addEventListener('shown.bs.modal', () => $('postDesc').focus());

  /* ================= Imagem do post ================= */
  let pendingImg = null;   // { url } da imagem escolhida, ainda não publicada
  const imgMsg = t => { $('imgMsg').textContent = t || ''; };
  function clearImg(){
    if (pendingImg) URL.revokeObjectURL(pendingImg.url);
    pendingImg = null;
    $('imgPreviewImg').removeAttribute('src');
    $('imgPreview').hidden = true; $('imgDrop').hidden = false;
    $('imgFile').value = ''; imgMsg();
  }
  function pickImg(file){
    if (!file) return;
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) { imgMsg('Escolha uma imagem JPG, PNG, WEBP ou GIF.'); return; }
    if (file.size > 10 * 1024 * 1024) { imgMsg('Essa imagem passa de 10 MB.'); return; }
    if (pendingImg) URL.revokeObjectURL(pendingImg.url);
    pendingImg = { url: URL.createObjectURL(file), file };
    $('imgPreviewImg').src = pendingImg.url;
    $('imgPreview').hidden = false; $('imgDrop').hidden = true; imgMsg();
  }
  $('imgDrop').addEventListener('click', () => $('imgFile').click());
  $('imgFile').addEventListener('change', e => pickImg(e.target.files[0]));
  $('imgRemove').addEventListener('click', clearImg);
  ['imgDrop', 'imgPreview'].forEach(id => {
    const el = $(id);
    ['dragenter', 'dragover'].forEach(t => el.addEventListener(t, e => { e.preventDefault(); el.classList.add('ed-drop'); }));
    el.addEventListener('dragleave', () => el.classList.remove('ed-drop'));
    el.addEventListener('drop', e => { e.preventDefault(); el.classList.remove('ed-drop'); pickImg(e.dataTransfer.files[0]); });
  });
  $('composeModal').addEventListener('hidden.bs.modal', clearImg);

  /* ================= Chat ================= */
  const drawer = $('chatDrawer'), log = $('chatLog');
  document.querySelectorAll(`#chatList .chat-item[data-user="${ME}"]`).forEach(el => el.remove());   // não conversa consigo mesmo
  /* as conversas ficam salvas e valem para as duas pessoas: { 'a|b': [ {f: quem enviou, text, at} ] } */
  const CHAT_KEY = 'freeart-chat-v1';
  const chatKey = h => [ME, h].sort().join('|');
  const chatMsgs = h => { const c = readJSON(CHAT_KEY, {}), l = c[chatKey(h)]; return Array.isArray(l) ? l : []; };
  function chatPush(h, m){
    const c = readJSON(CHAT_KEY, {}), k = chatKey(h);   // a conversa é sempre entre eu e a outra pessoa
    (c[k] = Array.isArray(c[k]) ? c[k] : []).push({ f: m.f, text: String(m.text).slice(0, 600), at: m.at || Date.now(), k: m.k || '' });
    c[k] = c[k].slice(-200); writeJSON(CHAT_KEY, c);
  }
  let chatWith = null;
  function chatRender(){
    if (!chatWith) return;
    const it = document.querySelector(`#chatList .chat-item[data-user="${chatWith}"]`), l = chatMsgs(chatWith);
    log.innerHTML = '';
    if (!l.length && it && it.querySelector('.prev')) add(it.querySelector('.prev').dataset.first || it.querySelector('.prev').textContent, 'in');
    l.forEach(m => add(m.text, m.f === ME ? 'out' : 'in'));
  }
  function chatPreviews(){
    document.querySelectorAll('#chatList .chat-item').forEach(it => {
      const pv = it.querySelector('.prev'); if (!pv) return;
      if (!pv.dataset.first) pv.dataset.first = pv.textContent;
      const l = chatMsgs(it.dataset.user), m = l[l.length - 1];
      pv.textContent = m ? (m.f === ME ? 'Você: ' : '') + m.text.split('\n')[0] : pv.dataset.first;
    });
  }
  document.querySelectorAll('.chat-item').forEach(i => i.addEventListener('click', () => {
    document.querySelectorAll('.chat-item').forEach(x => x.classList.remove('selected'));
    i.classList.add('selected');
    $('chatWith').textContent = i.dataset.name; chatWith = i.dataset.user;
    chatRender();
    drawer.hidden = false; $('chatInput').focus();
  }));
  $('chatClose').addEventListener('click', () => { drawer.hidden = true; chatWith = null; });
  $('chatForm').addEventListener('submit', e => {
    e.preventDefault(); const inp = $('chatInput');
    if (inp.value.trim() && chatWith) { chatPush(chatWith, { f: ME, text: inp.value.trim() }); inp.value = ''; chatRender(); chatPreviews(); }
  });
  function add(t, d){ const b = document.createElement('div'); b.className = 'bubble ' + d; b.textContent = t; b.style.whiteSpace = 'pre-line'; log.appendChild(b); log.scrollTop = log.scrollHeight; }
  function openChat(h){
    const it = [...document.querySelectorAll('#chatList .chat-item')].find(i => i.dataset.user === h);
    if (!it) return;
    hideNow(); it.click(); it.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  /* ================= Perfil: cartão lateral (meu perfil) ================= */
  function renderMe(){
    const u = users[ME];
    ['sbName', 'sbAvatar', 'navProfile'].forEach(id => { const el = $(id); el.dataset.user !== undefined && (el.dataset.user = ME); if (el.hasAttribute('href')) el.href = '#/perfil/' + ME; });
    $('sbName').closest('section').querySelector('a.d-inline-block').href = '#/perfil/' + ME;
    setAvatar($('sbAvatar'), u);
    $('sbName').textContent = u.name;
    $('sbHandle').textContent = '@' + ME;
    $('sbBio').textContent = u.bio;
    $('sbSpec').textContent = u.spec;
    $('sbSpecIcon').className = 'bi ' + (SPEC_ICONS[u.spec] || 'bi-stars');
    $('sbLoc').textContent = u.loc;
    $('sbBirth').textContent = 'Nascimento: ' + u.birth;
  }

  /* ================= Perfil: página (estilo X) ================= */
  const updateFollowBtn = (b, u) => {
    b.classList.toggle('is-following', u.followed);
    b.textContent = u.followed ? 'Seguindo' : 'Seguir';
    b.setAttribute('aria-pressed', String(u.followed));
  };

  function renderProfile(){
    const u = users[profileHandle]; if (!u) return;
    const mine = profileHandle === ME, works = worksOf(profileHandle);
    setAvatar($('pvAvatar'), u);
    setBanner($('pvBanner'), u);
    $('pvName').textContent = u.name;
    $('pvTopName').textContent = u.name;
    $('pvTopCount').textContent = works + (works === 1 ? ' obra' : ' obras');
    $('pvHandle').textContent = '@' + profileHandle;
    $('pvBio').textContent = u.bio;
    $('pvSpec').textContent = u.spec;
    $('pvSpecIcon').className = 'bi ' + (SPEC_ICONS[u.spec] || 'bi-stars');
    $('pvLoc').textContent = u.loc;
    $('pvBirth').textContent = 'Nascimento: ' + u.birth;
    $('pvWorks').textContent = fmt(works);
    $('pvWorksLbl').textContent = works === 1 ? 'Obra' : 'Obras';
    $('pvFollowing').textContent = fmt(u.following);
    $('pvFollowers').textContent = fmt(u.followers);
    $('pvEdit').hidden = !mine;
    $('pvFollow').hidden = mine;
    $('pvMsg').hidden = mine;
    updateFollowBtn($('pvFollow'), u);
    document.title = `${u.name} (@${profileHandle}) — FreeArt`;
    $('pageTitle').textContent = 'Perfil de ' + u.name;
  }

  const EMPTY = {
    obras:     [h => h === ME ? 'Você ainda não publicou nenhuma obra. Use o botão + para publicar.' : '@' + h + ' ainda não publicou nenhuma obra.', 'bi-brush'],
    midia:     [() => 'Nenhuma imagem, vídeo ou áudio por aqui ainda.', 'bi-images'],
    curtidas:  [h => h === ME ? 'Você ainda não curtiu nenhuma obra.' : 'As curtidas de @' + h + ' são privadas.', 'bi-heart']
  };

  function renderChips(){
    const counts = {};
    feed.querySelectorAll(':scope > article').forEach(a => { const t = tagOf(a); counts[t] = (counts[t] || 0) + 1; });
    const box = $('catChips'); box.textContent = '';
    CATS.forEach(c => {
      const a = document.createElement('a');
      a.className = 'cat-chip' + (catMode === c ? ' active' : ''); a.href = '#/categoria/' + slug(c);
      if (catMode === c) a.setAttribute('aria-current', 'true');
      a.append(c);
      if (counts[c]) { const n = document.createElement('span'); n.className = 'n'; n.textContent = counts[c]; a.append(' ', n); }
      box.appendChild(a);
    });
    const msg = $('catNowMsg'), back = $('catNowBack');
    if (catMode && catMode !== 'lista') {
      const n = counts[catMode] || 0;
      msg.textContent = '';
      const st = document.createElement('strong'); st.textContent = catMode;
      msg.append('Mostrando só obras de ', st, ' · ' + n + (n === 1 ? ' obra' : ' obras'));
      back.hidden = false;
    } else { msg.textContent = 'Escolha uma categoria para ver só aquele tipo de obra.'; back.hidden = true; }
  }

  function applyFilter(){
    if (svcMode || notifMode || helpMode) { $('feedEmpty').hidden = true; return; }
    let visible = 0;
    if (catMode) renderChips();
    feed.querySelectorAll(':scope > article').forEach(a => {
      let show = true;
      if (catMode === 'lista') show = false;
      else if (catMode) show = tagOf(a) === catMode;
      else if (profileHandle) {
        if (profileFilter === 'curtidas') show = profileHandle === ME && !!a.querySelector('.like-btn.active');
        else {
          show = a.dataset.user === profileHandle;
          if (show && profileFilter === 'midia') show = !!a.querySelector('.media-box, .audio-box');
        }
      }
      a.hidden = !show;
      if (show) visible++;
    });
    const empty = (profileHandle || (catMode && catMode !== 'lista')) && visible === 0;
    $('feedEmpty').hidden = !empty;
    if (empty && catMode) {
      $('feedEmptyMsg').textContent = 'Ainda não há obras em ' + catMode + '. Que tal ser a primeira pessoa a publicar?';
      $('feedEmptyIcon').className = 'bi bi-collection fs-2 d-block mb-2';
    } else if (empty) {
      const [msg, icon] = EMPTY[profileFilter];
      $('feedEmptyMsg').textContent = msg(profileHandle);
      $('feedEmptyIcon').className = 'bi ' + icon + ' fs-2 d-block mb-2';
    }
  }

  const tabs = [...document.querySelectorAll('#profileTabs [data-filter]')];
  function syncTabs(){
    tabs.forEach(t => {
      const on = t.dataset.filter === profileFilter;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { profileFilter = t.dataset.filter; syncTabs(); applyFilter(); });
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      n.focus(); n.click();
    });
  });

  function setCurrent(el, on){
    if (on) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
    el.classList.toggle('active', on);
  }

  function route(){
    const h = location.hash;
    const m = h.match(/^#\/perfil\/([a-z0-9_]+)\/?$/i);
    const mc = h.match(/^#\/categoria\/([a-z0-9-]+)\/?$/i);
    const wasCat = !!catMode;
    let handle = null; catMode = null; svcMode = false; notifMode = false; helpMode = false;
    if (m) handle = users[m[1].toLowerCase()] ? m[1].toLowerCase() : null;
    else if (/^#\/servicos\/?$/i.test(h)) svcMode = true;
    else if (/^#\/notificacoes\/?$/i.test(h)) notifMode = true;
    else if (/^#\/ajuda\/?$/i.test(h)) helpMode = true;
    else if (/^#\/categorias\/?$/i.test(h)) catMode = 'lista';
    else if (mc) catMode = CATS.find(c => slug(c) === mc[1].toLowerCase()) || 'lista';
    else if (h && h !== '#' && h !== '#/') return;   // âncoras internas (ex.: "pular para o conteúdo")
    profileHandle = handle;
    profileFilter = 'obras';
    hideNow();
    $('profileView').hidden = !handle;
    $('svcView').hidden = !svcMode; $('notifView').hidden = !notifMode; $('helpView').hidden = !helpMode; feed.hidden = svcMode || notifMode || helpMode;
    const cp = $('catPanel'); cp.hidden = !catMode;
    if (catMode && !wasCat) { cp.classList.remove('enter'); void cp.offsetWidth; cp.classList.add('enter'); }
    setCurrent($('navHome'), !handle && !catMode && !svcMode && !notifMode && !helpMode);
    setCurrent($('navNotif'), notifMode);
    setCurrent($('navHelp'), helpMode);
    setCurrent($('navSvc'), svcMode);
    setCurrent($('navCats'), !!catMode);
    setCurrent($('navProfile'), handle === ME);
    if (handle) { renderProfile(); syncTabs(); }
    else if (svcMode) { document.title = 'Serviços — FreeArt'; $('pageTitle').textContent = 'Serviços'; renderSvc(); }
    else if (notifMode) { document.title = 'Notificações — FreeArt'; $('pageTitle').textContent = 'Notificações'; renderNotif(); }
    else if (helpMode) { document.title = 'Ajuda — FreeArt'; $('pageTitle').textContent = 'Ajuda'; renderHelp(); }
    else if (catMode) {
      const t = catMode === 'lista' ? 'Categorias' : 'Categoria: ' + catMode;
      document.title = t + ' — FreeArt'; $('pageTitle').textContent = t;
    }
    else { document.title = HOME_TITLE; $('pageTitle').textContent = 'Página Principal'; }
    applyFilter();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  /* ================= Seguir (salvo por conta) ================= */
  const FOL_KEY = 'freeart-follow-v1' + KS;
  { const l = readJSON(FOL_KEY, []); (Array.isArray(l) ? l : []).forEach(h => { if (users[h] && h !== ME) { users[h].followed = true; users[h].followers += 1; } }); }
  function toggleFollow(h){
    const u = users[h]; if (!u) return;
    u.followed = !u.followed;
    u.followers += u.followed ? 1 : -1;
    writeJSON(FOL_KEY, Object.keys(users).filter(k => users[k].followed));
    if (profileHandle === h) renderProfile();
    if (hc.dataset.handle === h) fillHover(h);
  }

  /* ================= Editar perfil (inclui foto e capa) ================= */
  const editEl = $('editModal');
  let draft = {};
  const editMsg = t => { $('edMsg').textContent = t || 'Clique na câmera ou arraste uma imagem para cá. Depois você ajusta zoom, posição e giro.'; };

  function paintEdit(){
    const me = users[ME];
    setAvatar($('edAvatar'), { photo: draft.photo, initials: initialsOf($('edName').value || me.name), color: me.color });
    setBanner($('edBanner'), { bannerImg: draft.bannerImg, banner: me.banner });
    $('edAvatarRm').hidden = !draft.photo;
    $('edBannerRm').hidden = !draft.bannerImg;
  }
  /* ---- Editor de recorte: arrastar, zoom e girar (foto redonda / capa retangular) ---- */
  const CROP = {
    photo:  { out: [320, 320],  title: 'Ajustar foto', ok: 'Usar foto', cls: 'is-photo',  key: 'photo' },
    banner: { out: [1200, 400], title: 'Ajustar capa', ok: 'Usar capa', cls: 'is-banner', key: 'bannerImg' }
  };
  const crop = { kind: null, img: null, url: null, nw: 0, nh: 0, zoom: 1, rot: 0, ox: 0, oy: 0, W: 0, H: 0, drag: null };
  const frame = $('cropFrame'), cimg = $('cropImg');
  const editForm = $('editForm');

  function setMode(m){
    editForm.dataset.mode = m;
    $('editTitulo').textContent = m === 'crop' ? CROP[crop.kind].title : 'Editar perfil';
  }
  // Escala que faz a imagem cobrir a moldura (considera a imagem girada de lado)
  function cropBase(){
    const side = crop.rot % 180 !== 0, ew = side ? crop.nh : crop.nw, eh = side ? crop.nw : crop.nh;
    return { ew, eh, s: Math.max(crop.W / ew, crop.H / eh) };
  }
  function cropRender(dragging){
    const { ew, eh, s } = cropBase();
    const mx = Math.max(0, (ew * s * crop.zoom - crop.W) / 2), my = Math.max(0, (eh * s * crop.zoom - crop.H) / 2);
    crop.ox = Math.min(mx, Math.max(-mx, crop.ox));      // a imagem sempre cobre a moldura
    crop.oy = Math.min(my, Math.max(-my, crop.oy));
    cimg.style.width = crop.nw * s * crop.zoom + 'px';
    cimg.style.height = crop.nh * s * crop.zoom + 'px';
    cimg.style.transform = `translate(-50%,-50%) translate(${crop.ox}px,${crop.oy}px) rotate(${crop.rot}deg)`;
    cimg.style.transition = dragging ? 'none' : 'transform 150ms ease-out';
  }
  function measureFrame(){ crop.W = frame.clientWidth; crop.H = frame.clientHeight; }
  function setZoom(z){ crop.zoom = Math.min(3, Math.max(1, z)); $('cropZoom').value = crop.zoom; cropRender(); }

  function openCropper(kind, file){
    if (!file) return;
    if (!file.type.startsWith('image/')) { editMsg('Escolha um arquivo de imagem.'); return; }
    if (file.size > 10 * 1024 * 1024) { editMsg('Essa imagem passa de 10 MB.'); return; }
    const url = URL.createObjectURL(file), img = new Image();
    img.onerror = () => { URL.revokeObjectURL(url); editMsg('Não consegui abrir essa imagem.'); };
    img.onload = () => {
      Object.assign(crop, { kind, img, url, nw: img.naturalWidth, nh: img.naturalHeight, zoom: 1, rot: 0, ox: 0, oy: 0, drag: null });
      frame.className = 'crop-frame ' + CROP[kind].cls;
      cimg.src = url;
      $('cropZoom').value = 1;
      $('cropOkLbl').textContent = CROP[kind].ok;
      editMsg();
      setMode('crop');
      measureFrame(); cropRender(); frame.focus();
    };
    img.src = url;
  }
  function closeCropper(){
    if (crop.url) URL.revokeObjectURL(crop.url);
    crop.img = null; crop.url = null; cimg.removeAttribute('src');
    setMode('form');
  }

  frame.addEventListener('pointerdown', e => {
    crop.drag = { x: e.clientX, y: e.clientY, ox: crop.ox, oy: crop.oy };
    frame.classList.add('dragging'); frame.setPointerCapture(e.pointerId);
  });
  frame.addEventListener('pointermove', e => {
    if (!crop.drag) return;
    crop.ox = crop.drag.ox + e.clientX - crop.drag.x;
    crop.oy = crop.drag.oy + e.clientY - crop.drag.y;
    cropRender(true);
  });
  const endDrag = () => { crop.drag = null; frame.classList.remove('dragging'); };
  frame.addEventListener('pointerup', endDrag);
  frame.addEventListener('pointercancel', endDrag);
  frame.addEventListener('wheel', e => { e.preventDefault(); setZoom(crop.zoom - e.deltaY * 0.002); }, { passive: false });
  frame.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
    if (!d) return;
    e.preventDefault(); crop.ox += d[0]; crop.oy += d[1]; cropRender();
  });
  $('cropZoom').addEventListener('input', e => { crop.zoom = +e.target.value; cropRender(); });
  $('cropRotate').addEventListener('click', () => { crop.rot = (crop.rot + 90) % 360; crop.ox = 0; crop.oy = 0; cropRender(); });
  $('cropCancel').addEventListener('click', closeCropper);
  window.addEventListener('resize', () => { if (editForm.dataset.mode === 'crop') { measureFrame(); cropRender(); } });

  $('cropOk').addEventListener('click', () => {
    const { out: [OW, OH], key } = CROP[crop.kind];
    const c = document.createElement('canvas'); c.width = OW; c.height = OH;
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, OW, OH);
    const { s } = cropBase(), k = OW / crop.W;
    x.translate(OW / 2, OH / 2);
    x.translate(crop.ox * k, crop.oy * k);
    x.rotate(crop.rot * Math.PI / 180);
    const sc = s * crop.zoom * k; x.scale(sc, sc);
    x.drawImage(crop.img, -crop.nw / 2, -crop.nh / 2);
    draft[key] = c.toDataURL('image/jpeg', .85);
    closeCropper(); editMsg(); paintEdit();
  });

  // Arrastar e soltar uma imagem sobre a capa ou a foto
  [['edBanner', 'banner'], ['edAvatarWrap', 'photo']].forEach(([id, kind]) => {
    const el = $(id);
    ['dragenter', 'dragover'].forEach(t => el.addEventListener(t, e => { e.preventDefault(); el.classList.add('ed-drop'); }));
    el.addEventListener('dragleave', () => el.classList.remove('ed-drop'));
    el.addEventListener('drop', e => { e.preventDefault(); el.classList.remove('ed-drop'); openCropper(kind, e.dataTransfer.files[0]); });
  });

  $('edAvatarBtn').addEventListener('click', () => $('edAvatarFile').click());
  $('edBannerBtn').addEventListener('click', () => $('edBannerFile').click());
  $('edAvatarFile').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; openCropper('photo', f); });
  $('edBannerFile').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; openCropper('banner', f); });
  $('edAvatarRm').addEventListener('click', () => { draft.photo = null; paintEdit(); });
  $('edBannerRm').addEventListener('click', () => { draft.bannerImg = null; paintEdit(); });
  $('edName').addEventListener('input', paintEdit);

  editEl.addEventListener('show.bs.modal', () => {
    const u = users[ME];
    $('edName').value = u.name; $('edBio').value = u.bio; $('edLoc').value = u.loc; $('edSpec').value = u.spec;
    draft = { photo: u.photo || null, bannerImg: u.bannerImg || null };
    setMode('form'); editMsg(); paintEdit();
  });
  editEl.addEventListener('shown.bs.modal', () => $('edName').focus());
  editEl.addEventListener('hidden.bs.modal', () => { if (editForm.dataset.mode === 'crop') closeCropper(); });

  // Pinta de novo tudo que mostra a minha foto/nome
  function paintMe(){
    const u = users[ME];
    renderMe();
    document.querySelectorAll(`[data-user="${ME}"] .avatar`).forEach(el => setAvatar(el, u));
    feed.querySelectorAll(`article[data-user="${ME}"] .user-link`).forEach(el => { el.textContent = u.name; });
    if (profileHandle) renderProfile();
    if (hc.dataset.handle === ME) fillHover(ME);
  }
  function saveMe(){
    const u = users[ME];
    try { localStorage.setItem('freeart-me-v2' + KS, JSON.stringify({ name: u.name, bio: u.bio, loc: u.loc, spec: u.spec, photo: u.photo || null, bannerImg: u.bannerImg || null })); } catch {}
  }
  function loadMe(){
    Object.keys(users).forEach(h => loadProfile(h));
    Object.keys(users).filter(h => h !== ME).forEach(h => paintUser(h));
  }
  function paintUser(h){
    const u = users[h];
    document.querySelectorAll(`[data-user="${h}"] .avatar, .chat-item[data-user="${h}"] .avatar`).forEach(el => setAvatar(el, u));
    document.querySelectorAll(`.user-link[data-user="${h}"], .chat-item[data-user="${h}"] strong`).forEach(el => { el.textContent = u.name; });
    const ci = document.querySelector(`.chat-item[data-user="${h}"]`); if (ci) ci.dataset.name = u.name;
  }
  function loadProfile(h){
    try {
      const sv = JSON.parse(localStorage.getItem('freeart-me-v2' + (h === 'lucassilva' ? '' : '-' + h)) || 'null'), u = users[h];
      if (!u) return;
      if (!sv || typeof sv !== 'object') return;
      if (typeof sv.name === 'string' && sv.name.trim()) u.name = sv.name.slice(0, 40);
      if (typeof sv.bio === 'string') u.bio = sv.bio.slice(0, 160);
      if (typeof sv.loc === 'string') u.loc = sv.loc.slice(0, 40);
      if (SPEC_ICONS[sv.spec]) u.spec = sv.spec;
      u.photo = isImg(sv.photo) ? sv.photo : null;
      u.bannerImg = isImg(sv.bannerImg) ? sv.bannerImg : null;
      u.initials = initialsOf(u.name);
    } catch {}
  }

  editForm.addEventListener('submit', e => {
    e.preventDefault();
    if (editForm.dataset.mode === 'crop') return;   // Enter dentro do editor não salva o perfil
    const name = $('edName').value.trim(); if (!name) return;
    Object.assign(users[ME], { name, initials: initialsOf(name), bio: $('edBio').value.trim(), loc: $('edLoc').value.trim(), spec: $('edSpec').value,
      photo: draft.photo || null, bannerImg: draft.bannerImg || null });
    saveMe(); paintMe();
    bootstrap.Modal.getOrCreateInstance(editEl).hide();
  });

  /* ================= Mini perfil flutuante (estilo Steam) ================= */
  const hc = $('hovercard');
  let showT, hideT, hcTarget = null;

  function fillHover(h){
    const u = users[h], mine = h === ME;
    hc.dataset.handle = h;
    hc.setAttribute('aria-label', 'Mini perfil de ' + u.name);
    setBanner($('hcBanner'), u);
    setAvatar($('hcAvatar'), u);
    $('hcDot').className = 'dot' + (u.online ? ' on' : '');
    $('hcStatus').textContent = u.online ? 'Online agora' : 'Offline';
    $('hcName').textContent = u.name;
    $('hcHandle').textContent = '@' + h;
    $('hcBio').textContent = u.bio;
    $('hcSpec').textContent = u.spec;
    $('hcSpecIcon').className = 'bi ' + (SPEC_ICONS[u.spec] || 'bi-stars');
    $('hcLoc').textContent = u.loc;
    const hw = worksOf(h);
    $('hcWorks').textContent = fmt(hw);
    $('hcWorksLbl').textContent = hw === 1 ? 'Obra' : 'Obras';
    $('hcFollowers').textContent = fmt(u.followers);
    $('hcView').href = '#/perfil/' + h;
    $('hcFollow').hidden = mine;
    $('hcMsg').hidden = mine || ![...document.querySelectorAll('#chatList .chat-item')].some(i => i.dataset.user === h);
    updateFollowBtn($('hcFollow'), u);
  }
  function placeHover(el){
    const r = el.getBoundingClientRect(), w = hc.offsetWidth, hgt = hc.offsetHeight, m = 8;
    const left = Math.min(Math.max(r.left, m), innerWidth - w - m);
    let top = r.bottom + 6;
    if (top + hgt > innerHeight - m) top = Math.max(m, r.top - hgt - 6);
    hc.style.left = left + 'px'; hc.style.top = top + 'px';
  }
  // só abre ao passar exatamente na foto ou no nome da pessoa (não no card/post inteiro)
  const TRIGGER = '.avatar-link[data-user], .user-link[data-user], .avatar[data-user], .chat-item .avatar, .chat-item strong';
  const trig = t => t && t.closest ? t.closest(TRIGGER) : null;
  const handleOf = el => el.closest('[data-user]').dataset.user;
  function openHover(el){
    clearTimeout(hideT);
    if (hcTarget === el && hc.classList.contains('show')) return;
    clearTimeout(showT);
    showT = setTimeout(() => {
      fillHover(handleOf(el)); placeHover(el);
      hc.classList.add('show'); hc.setAttribute('aria-hidden', 'false'); hcTarget = el;
    }, hc.classList.contains('show') ? 80 : 350);
  }
  function hideNow(){
    clearTimeout(showT); clearTimeout(hideT);
    hc.classList.remove('show'); hc.setAttribute('aria-hidden', 'true'); hcTarget = null;
  }
  function closeHover(){ clearTimeout(showT); clearTimeout(hideT); hideT = setTimeout(hideNow, 200); }

  if (matchMedia('(hover: hover)').matches) {
    document.addEventListener('mouseover', e => { const t = trig(e.target); if (t) openHover(t); });
    document.addEventListener('mouseout', e => {
      const t = trig(e.target);
      if (t && !t.contains(e.relatedTarget)) closeHover();
    });
    hc.addEventListener('mouseenter', () => clearTimeout(hideT));
    hc.addEventListener('mouseleave', closeHover);
  }
  document.addEventListener('focusin', e => { const t = trig(e.target) || (e.target.matches('.chat-item') ? e.target.querySelector('.avatar') : null); if (t && e.target.matches(':focus-visible')) openHover(t); });
  document.addEventListener('focusout', e => { if (trig(e.target) || e.target.matches('.chat-item')) closeHover(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hideNow(); });
  window.addEventListener('scroll', hideNow, { passive: true });

  /* ================= Cliques globais ================= */
  document.addEventListener('click', e => {
    const dead = e.target.closest('a[href="#"]');        // links ainda sem destino não devem sair da página atual
    if (dead) e.preventDefault();
    if (trig(e.target) || e.target.closest('#hovercard a')) hideNow();
    const f = e.target.closest('[data-follow]');
    if (f) toggleFollow(f.closest('#hovercard') ? hc.dataset.handle : profileHandle);
    const m = e.target.closest('[data-msg]');
    if (m) openChat(m.closest('#hovercard') ? hc.dataset.handle : profileHandle);
  });

  /* ================= Player de áudio (simulado) ================= */
  const mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  let playingAp = null;
  function initPlayer(box){
    const btn = box.querySelector('.ap-btn'), wave = box.querySelector('.wave'), cur = box.querySelector('.ap-time b');
    const dur = +box.dataset.dur || 120; let t = 0, timer = null, bars = [];
    const build = () => {
      const n = Math.max(12, Math.floor((wave.clientWidth + 2) / 5));
      if (n === bars.length) return;
      wave.textContent = ''; bars = [];
      for (let i = 0; i < n; i++) {
        const v = .5 + .28 * Math.sin(i * .55) + .22 * Math.sin(i * 1.7 + 1) * Math.cos(i * .31);   // forma de onda fixa
        const b = document.createElement('span'); b.style.height = Math.round(Math.min(1, Math.max(.16, v)) * 100) + '%';
        wave.appendChild(b); bars.push(b);
      }
      paint();
    };
    const paint = () => {
      const k = Math.round(bars.length * t / dur);
      bars.forEach((b, i) => b.classList.toggle('on', i < k));
      cur.textContent = mmss(t);
      wave.setAttribute('aria-valuenow', Math.floor(t)); wave.setAttribute('aria-valuetext', mmss(t) + ' de ' + mmss(dur));
    };
    const pause = () => {
      clearInterval(timer); timer = null;
      btn.querySelector('i').className = 'bi bi-play-fill'; btn.setAttribute('aria-label', 'Reproduzir áudio');
      if (playingAp === pause) playingAp = null;
    };
    const play = () => {
      if (playingAp && playingAp !== pause) playingAp();
      if (t >= dur) t = 0;
      playingAp = pause;
      btn.querySelector('i').className = 'bi bi-pause-fill'; btn.setAttribute('aria-label', 'Pausar áudio');
      timer = setInterval(() => { t = Math.min(dur, t + .1); paint(); if (t >= dur) { pause(); t = 0; paint(); } }, 100);
    };
    btn.addEventListener('click', () => timer ? pause() : play());
    const seek = e => { const r = wave.getBoundingClientRect(); t = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * dur; paint(); };
    let drag = false;
    wave.addEventListener('pointerdown', e => { drag = true; wave.setPointerCapture(e.pointerId); seek(e); });
    wave.addEventListener('pointermove', e => { if (drag) seek(e); });
    wave.addEventListener('pointerup', () => { drag = false; });
    wave.addEventListener('keydown', e => {
      const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
      if (d) { e.preventDefault(); t = Math.max(0, Math.min(dur, t + d)); paint(); }
    });
    new ResizeObserver(build).observe(wave);
    build();
  }
  document.querySelectorAll('.audio-box').forEach(initPlayer);

  /* ================= Serviços (pedidos de trabalho e propostas) ================= */
  const SVC_CATS = {
    'Artes e Entretenimento': ['Animação de Festas', 'Produção Musical', 'Teatro e Performance', 'Dança'],
    'Artes Visuais': ['Pintura e Ilustração', 'Escultura', 'Caligrafia'],
    'Fotografia e Vídeo': ['Cobertura de Eventos', 'Ensaios', 'Edição de Vídeo'],
    'Design e Criação': ['Identidade Visual', 'Arte Digital']
  };
  const T0 = Date.now(), ago = m => T0 - m * 60000;
  const SVC_SEED = [
    { id: 's1', title: 'Palhaço para Festa Infantil de Aniversário', by: 'Bruna A.', at: ago(1440), props: 3, cat: 'Artes e Entretenimento', sub: 'Animação de Festas',
      desc: 'Preciso de um palhaço/animador para a festa de 6 anos do meu filho, com cerca de 25 crianças. Gostaria de brincadeiras, mágicas simples, balões e música. A festa tem 2 horas de duração e o local é um salão de festas na Barra da Tijuca. Prefiro quem já tenha experiência com crianças pequenas.' },
    { id: 's2', title: 'Música ao Vivo para Casamento', by: 'Mariana T.', at: ago(2880), props: 4, cat: 'Artes e Entretenimento', sub: 'Produção Musical',
      desc: 'Estamos procurando um músico ou duo (voz e violão) para a cerimônia e o coquetel do nosso casamento, com repertório de MPB, pop acústico e algumas músicas internacionais. A cerimônia será ao ar livre, em Petrópolis. Precisamos de alguém no dia 14 de março, das 16h às 19h, com equipamento de som próprio. Enviem portfólio e valores.' },
    { id: 's3', title: 'Ilustração de capa para livro infantil', by: 'Rafael C.', at: ago(4320), props: 2, cat: 'Artes Visuais', sub: 'Pintura e Ilustração',
      desc: 'Escrevi um livro infantil sobre um dragão que tem medo do escuro e preciso de uma capa colorida, em estilo aquarela ou guache. Posso enviar o texto e algumas referências. O prazo ideal é de 3 semanas.' },
    { id: 's4', title: 'Cobertura fotográfica de show independente', by: 'Júlia M.', at: ago(600), props: 1, cat: 'Fotografia e Vídeo', sub: 'Cobertura de Eventos',
      desc: 'Nossa banda faz um show de lançamento no próximo mês, numa casa de shows na Lapa. Precisamos de fotos do palco, do público e dos bastidores, entregues em até 5 dias depois do evento.' }
  ];
  const SVC_KEY = 'freeart-svc-v1' + KS, SVC_LIM = 150, AV_COLORS = ['#c2410c', '#0f766e', '#7b2d8b', '#1d4ed8', '#a16207', '#be185d'];
  const svcState = { sent: {}, saved: [], mine: [] };
  let svcTab = 'explorar', svcCat = null, svcSort = 'recentes', propId = null;
  const svcOpen = new Set();

  function svcLoad(){
    try {
      const v = JSON.parse(localStorage.getItem(SVC_KEY) || 'null'); if (!v || typeof v !== 'object') return;
      if (v.sent && typeof v.sent === 'object') Object.entries(v.sent).forEach(([k, p]) => {
        if (p && typeof p.value === 'number' && isFinite(p.value) && p.value > 0) svcState.sent[k] = { value: p.value, days: Number.isInteger(p.days) ? p.days : null, msg: String(p.msg || '').slice(0, 300) };
      });
      if (Array.isArray(v.saved)) svcState.saved = v.saved.filter(x => typeof x === 'string').slice(0, 200);
      if (Array.isArray(v.mine)) v.mine.forEach(r => {
        if (r && typeof r.title === 'string' && typeof r.desc === 'string' && typeof r.at === 'number' && SVC_CATS[r.cat] && SVC_CATS[r.cat].includes(r.sub))
          svcState.mine.push({ id: String(r.id).slice(0, 24), title: r.title.slice(0, 80), desc: r.desc.slice(0, 500), cat: r.cat, sub: r.sub, at: r.at, props: 0, mine: true });
      });
    } catch {}
  }
  function svcSave(){
    try { localStorage.setItem(SVC_KEY, JSON.stringify({ sent: svcState.sent, saved: svcState.saved, mine: svcState.mine.map(({ id, title, desc, cat, sub, at }) => ({ id, title, desc, cat, sub, at })) })); } catch {}
  }
  // pedidos publicados por outras contas também aparecem para todos
  const svcOthers = [];
  function svcLoadOthers(){
    Object.keys(users).filter(h => h !== ME).forEach(h => {
      const v = readJSON('freeart-svc-v1-' + h, null);
      if (v && Array.isArray(v.mine)) v.mine.forEach(r => {
        if (r && typeof r.title === 'string' && typeof r.desc === 'string' && typeof r.at === 'number' && SVC_CATS[r.cat] && SVC_CATS[r.cat].includes(r.sub))
          svcOthers.push({ owner: h, rawId: String(r.id).slice(0, 24), id: 'o' + h + '-' + String(r.id).slice(0, 24), title: r.title.slice(0, 80), desc: r.desc.slice(0, 500), cat: r.cat, sub: r.sub, at: r.at, props: 0, by: (n => n[1] ? n[0] + ' ' + n[1][0] + '.' : n[0])(users[h].name.split(' ')) });
      });
    });
  }
  svcLoadOthers();
  const svcAll = () => [...svcState.mine, ...svcOthers, ...SVC_SEED];
  /* propostas de verdade (compartilhadas entre as contas): { id, svc, owner, from, title, value, days, msg, status, at } */
  const PROPS_KEY = 'freeart-props-v1';
  const readProps = () => { const v = readJSON(PROPS_KEY, []); return Array.isArray(v) ? v : []; };
  const propById = id => readProps().find(x => x.id === id);
  const propFor = sv => sv.owner ? readProps().find(x => x.from === ME && x.owner === sv.owner && x.svc === sv.rawId) : null;
  const nProps = s => {
    const l = readProps();
    if (s.owner) return s.props + l.filter(x => x.owner === s.owner && x.svc === s.rawId).length;
    if (s.mine) return s.props + l.filter(x => x.owner === ME && x.svc === s.id).length;
    return s.props + (svcState.sent[s.id] ? 1 : 0);
  };
  const NOTIF_PREFIX = 'freeart-notif-v1-';
  function pushNotif(handle, n){   // grava a notificação direto na conta de outra pessoa
    const key = NOTIF_PREFIX + handle, v = readJSON(key, { base: Date.now(), read: {}, gone: [], extra: [] });
    v.extra = Array.isArray(v.extra) ? v.extra : [];
    v.extra.push({ id: 'x' + Date.now() + Math.floor(Math.random() * 1000), at: Date.now(), by: null, link: null, unread: true, ...n });
    v.extra = v.extra.slice(-100); writeJSON(key, v);
  }
  function sendProposal(sv, value, days, msg){
    if (!sv.owner) return false;   // pedidos de exemplo não têm dono real
    const l = readProps(), id = 'pr-' + ME + '-' + sv.owner + '-' + sv.rawId, old = l.find(x => x.id === id);
    const e = { id, svc: sv.rawId, owner: sv.owner, from: ME, title: sv.title, value, days, msg, status: 'pendente', at: old ? old.at : Date.now(), upd: Date.now() };
    writeJSON(PROPS_KEY, [...l.filter(x => x.id !== id), e]);
    pushNotif(sv.owner, { type: 'proposal', actor: ME, text: old ? 'atualizou a proposta para' : 'enviou uma proposta para', quote: sv.title, ref: id });
    return true;
  }
  function retireProposal(sv){
    const p = propFor(sv); if (!p) return;
    writeJSON(PROPS_KEY, readProps().filter(x => x.id !== p.id));
  }
  const brl = n => 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
  function ago_(t){
    const m = Math.max(0, Math.floor((Date.now() - t) / 60000));
    if (m < 1) return 'agora'; if (m < 60) return 'há ' + m + ' min'; if (m < 1440) return 'há ' + Math.floor(m / 60) + ' h';
    const d = Math.floor(m / 1440); return 'há ' + d + (d === 1 ? ' dia' : ' dias');
  }
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  let toastT;
  function toast(msg){ const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2800); }

  function svcCard(sv){
    const art = mk('article', 'fa-card svc-card'); art.dataset.id = sv.id; art.setAttribute('aria-labelledby', 'svt-' + sv.id);
    const row = mk('div', 'svc-row'), h = mk('h3', null, sv.title); h.id = 'svt-' + sv.id; row.appendChild(h);
    const sent = svcState.sent[sv.id], pr = propFor(sv), accepted = pr && pr.status === 'aceita';
    if (sv.mine) row.appendChild(mk('span', 'fa-tag accent', 'Seu pedido'));
    else if (accepted) { const b = mk('button', 'fa-btn btn-sm', 'Abrir conversa'); b.type = 'button'; b.dataset.act = 'chat'; row.appendChild(b); }
    else {
      const b = mk('button', 'fa-btn btn-sm' + (sent ? ' fa-btn-ghost' : ''), sent ? 'Editar proposta' : 'Faça sua proposta'); b.type = 'button'; b.dataset.act = 'propose'; row.appendChild(b);
    }
    art.appendChild(row);
    const n = nProps(sv);
    art.appendChild(mk('div', 'svc-meta', 'Publicado: ' + ago_(sv.at) + ' · Propostas: ' + n));
    const long = sv.desc.length > SVC_LIM, open = svcOpen.has(sv.id), d = mk('p', 'svc-desc');
    d.append(long && !open ? sv.desc.slice(0, SVC_LIM).trimEnd() + '… ' : sv.desc + (long ? ' ' : ''));
    if (long) { const m = mk('button', 'svc-more', open ? 'Ver menos' : 'Ver mais detalhes'); m.type = 'button'; m.dataset.act = 'more'; m.setAttribute('aria-expanded', open); d.appendChild(m); }
    art.appendChild(d);
    art.appendChild(mk('div', 'svc-cat', 'Categoria: ' + sv.cat + ' · Subcategoria: ' + sv.sub));
    if (sent) {
      const box = mk('div', 'svc-sent'), p = mk('p');
      const st = mk('strong', null, 'Sua proposta: ' + brl(sent.value) + (sent.days ? ' · ' + sent.days + (sent.days === 1 ? ' dia' : ' dias') : ''));
      p.append(st, document.createElement('br'), sent.msg);
      if (pr) { const stx = { pendente: 'Aguardando resposta de ' + sv.by, aceita: 'Proposta aceita por ' + sv.by + '!', recusada: 'Proposta recusada. Você pode enviar outra.' }[pr.status] || '';
        p.append(document.createElement('br'), Object.assign(mk('span', 'svc-status svc-st-' + pr.status), { textContent: stx })); }
      box.append(p);
      if (!accepted) { const r = mk('button', 'svc-more', 'Retirar'); r.type = 'button'; r.dataset.act = 'retire'; box.appendChild(r); }
      art.appendChild(box);
    }
    if (sv.mine && n > 0) { const vb = mk('button', 'svc-more', 'Ver ' + (n === 1 ? 'a proposta' : n + ' propostas') + ' em Notificações'); vb.type = 'button'; vb.dataset.act = 'props'; art.appendChild(vb); }
    const foot = mk('div', 'svc-foot'), by = mk('div', 'svc-by');
    const name = sv.mine ? users[ME].name.split(' ').map((w, i) => i ? w[0] + '.' : w).join(' ') : sv.by;
    const av = mk('div', 'avatar', name[0]); av.style.background = AV_COLORS[(name.charCodeAt(0) + name.length) % AV_COLORS.length]; av.setAttribute('aria-hidden', 'true');
    if (sv.mine && isImg(users[ME].photo)) { av.textContent = ''; av.style.background = `url("${users[ME].photo}") center/cover no-repeat`; }
    by.append(av, mk('span', null, name));
    const acts = mk('div', 'svc-acts'), saved = svcState.saved.includes(sv.id);
    if (sv.mine) { const x = mk('button', 'svc-ico'); x.type = 'button'; x.dataset.act = 'del'; x.setAttribute('aria-label', 'Excluir pedido'); x.innerHTML = '<i class="bi bi-trash" aria-hidden="true"></i>'; acts.appendChild(x); }
    const sb = mk('button', 'svc-ico'); sb.type = 'button'; sb.dataset.act = 'save'; sb.setAttribute('aria-pressed', saved); sb.setAttribute('aria-label', saved ? 'Remover dos salvos' : 'Salvar pedido');
    sb.innerHTML = '<i class="bi ' + (saved ? 'bi-bookmark-fill' : 'bi-bookmark') + '" aria-hidden="true"></i>'; acts.appendChild(sb);
    foot.append(by, acts); art.appendChild(foot);
    return art;
  }

  const SVC_EMPTY = {
    explorar: ['Nenhum pedido nesta categoria por enquanto.', 'bi-search'],
    propostas: ['Você ainda não enviou propostas. Escolha um pedido em Explorar.', 'bi-send'],
    salvos: ['Nada salvo ainda. Toque no marcador de um pedido para guardá-lo aqui.', 'bi-bookmark'],
    pedidos: ['Você ainda não pediu nenhum serviço. Use o botão "Pedir um serviço".', 'bi-megaphone']
  };
  function renderSvc(){
    let l = svcAll();
    const ids = new Set(l.map(x => x.id));
    const counts = { propostas: l.filter(x => svcState.sent[x.id]).length, salvos: l.filter(x => svcState.saved.includes(x.id)).length, pedidos: svcState.mine.length };
    document.querySelectorAll('#svcTabs [data-n]').forEach(e => { e.textContent = counts[e.dataset.n] || ''; });
    document.querySelectorAll('#svcTabs [data-svc-tab]').forEach(t => {
      const on = t.dataset.svcTab === svcTab; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
    });
    if (svcTab === 'propostas') l = l.filter(x => svcState.sent[x.id]);
    else if (svcTab === 'salvos') l = l.filter(x => svcState.saved.includes(x.id));
    else if (svcTab === 'pedidos') l = l.filter(x => x.mine);
    if (svcCat) l = l.filter(x => x.cat === svcCat);
    l.sort(svcSort === 'recentes' ? (a, b) => b.at - a.at : svcSort === 'menos' ? (a, b) => nProps(a) - nProps(b) : (a, b) => nProps(b) - nProps(a));
    const chips = $('svcChips'); chips.textContent = '';
    [null, ...Object.keys(SVC_CATS)].forEach(c => {
      const b = mk('button', 'cat-chip' + (svcCat === c ? ' active' : ''), c || 'Todos'); b.type = 'button'; b.dataset.cat = c || ''; b.setAttribute('aria-pressed', svcCat === c); chips.appendChild(b);
    });
    const list = $('svcList'); list.textContent = ''; l.forEach(x => list.appendChild(svcCard(x)));
    $('svcEmpty').hidden = l.length > 0;
    if (!l.length) { const [m, i] = SVC_EMPTY[svcTab]; $('svcEmptyMsg').textContent = m; $('svcEmptyIcon').className = 'bi ' + i + ' fs-2 d-block mb-2'; }
  }

  /* --- eventos da lista, abas, filtros --- */
  $('svcList').addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const id = b.closest('article').dataset.id, sv = svcAll().find(x => x.id === id); if (!sv) return;
    const act = b.dataset.act;
    if (act === 'more') { svcOpen.has(id) ? svcOpen.delete(id) : svcOpen.add(id); renderSvc(); }
    else if (act === 'save') {
      const i = svcState.saved.indexOf(id); if (i < 0) svcState.saved.push(id); else svcState.saved.splice(i, 1);
      svcSave(); renderSvc(); toast(i < 0 ? 'Pedido salvo.' : 'Removido dos salvos.');
    }
    else if (act === 'propose') openProposal(sv);
    else if (act === 'chat') openChat(sv.owner);
    else if (act === 'props') location.hash = '#/notificacoes';
    else if (act === 'retire') { retireProposal(sv); delete svcState.sent[id]; svcSave(); renderSvc(); toast('Proposta retirada.'); }
    else if (act === 'del') {
      svcState.mine = svcState.mine.filter(x => x.id !== id); delete svcState.sent[id];
      svcState.saved = svcState.saved.filter(x => x !== id); svcSave(); renderSvc(); toast('Pedido excluído.');
    }
  });
  const svcTabs = [...document.querySelectorAll('#svcTabs [data-svc-tab]')];
  svcTabs.forEach((t, i) => {
    t.addEventListener('click', () => { svcTab = t.dataset.svcTab; renderSvc(); });
    t.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
      e.preventDefault(); const n = svcTabs[(i + d + svcTabs.length) % svcTabs.length]; svcTab = n.dataset.svcTab; renderSvc(); n.focus();
    });
  });
  $('svcChips').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; svcCat = b.dataset.cat || null; renderSvc(); });
  $('svcSort').addEventListener('change', e => { svcSort = e.target.value; renderSvc(); });

  /* --- proposta --- */
  const propEl = $('propModal');
  function openProposal(sv){
    propId = sv.id; const cur = svcState.sent[sv.id];
    $('propFor').textContent = 'Para: ' + sv.title;
    $('propValue').value = cur ? String(cur.value).replace('.', ',') : ''; $('propDays').value = cur && cur.days ? cur.days : '';
    $('propMsg').value = cur ? cur.msg : ''; $('propErr').textContent = ''; $('propCount').textContent = $('propMsg').value.length + '/300';
    $('propSubmit').textContent = cur ? 'Atualizar proposta' : 'Enviar proposta';
    bootstrap.Modal.getOrCreateInstance(propEl).show();
  }
  propEl.addEventListener('shown.bs.modal', () => $('propValue').focus());
  $('propForm').addEventListener('input', () => { $('propErr').textContent = ''; });
  $('propMsg').addEventListener('input', () => { $('propCount').textContent = $('propMsg').value.length + '/300'; });
  $('propForm').addEventListener('submit', e => {
    e.preventDefault();
    const value = Number($('propValue').value.trim().replace(/\./g, '').replace(',', '.')), msg = $('propMsg').value.trim(), dRaw = $('propDays').value.trim();
    const days = dRaw === '' ? null : Number(dRaw), err = t => { $('propErr').textContent = t; };
    if (!isFinite(value) || value <= 0 || value > 1000000) { err('Informe um valor válido, maior que zero.'); $('propValue').focus(); return; }
    if (days !== null && (!Number.isInteger(days) || days < 1 || days > 365)) { err('O prazo deve ficar entre 1 e 365 dias.'); $('propDays').focus(); return; }
    if (msg.length < 10) { err('Escreva uma mensagem com pelo menos 10 caracteres.'); $('propMsg').focus(); return; }
    const sv = svcAll().find(x => x.id === propId); if (!sv) return;
    svcState.sent[propId] = { value, days, msg }; svcSave();
    bootstrap.Modal.getOrCreateInstance(propEl).hide(); renderSvc();
    if (!sendProposal(sv, value, days, msg)) onProposal(sv); else renderSvc();
    toast('Proposta enviada para ' + (sv.by || 'o cliente').replace(/\.$/, '') + '.');
  });

  /* --- pedir um serviço --- */
  const reqEl = $('reqModal'), reqCat = $('reqCat'), reqSub = $('reqSub');
  Object.keys(SVC_CATS).forEach(c => reqCat.appendChild(mk('option', null, c)));
  const fillSub = () => { reqSub.textContent = ''; SVC_CATS[reqCat.value].forEach(c => reqSub.appendChild(mk('option', null, c))); };
  reqCat.addEventListener('change', fillSub); fillSub();
  $('reqDesc').addEventListener('input', () => { $('reqCount').textContent = $('reqDesc').value.length + '/500'; });
  reqEl.addEventListener('show.bs.modal', () => { $('reqForm').reset(); fillSub(); $('reqErr').textContent = ''; $('reqCount').textContent = '0/500'; });
  reqEl.addEventListener('shown.bs.modal', () => $('reqName').focus());
  $('reqForm').addEventListener('input', () => { $('reqErr').textContent = ''; });
  $('reqForm').addEventListener('submit', e => {
    e.preventDefault();
    const title = $('reqName').value.trim(), desc = $('reqDesc').value.trim(), err = t => { $('reqErr').textContent = t; };
    if (title.length < 5) { err('Dê um título ao pedido (mínimo de 5 caracteres).'); $('reqName').focus(); return; }
    if (desc.length < 20) { err('Descreva o pedido com pelo menos 20 caracteres.'); $('reqDesc').focus(); return; }
    svcState.mine.unshift({ id: 'm' + Date.now(), title, desc, cat: reqCat.value, sub: reqSub.value, at: Date.now(), props: 0, mine: true });
    svcSave(); svcTab = 'pedidos'; svcCat = null;
    bootstrap.Modal.getOrCreateInstance(reqEl).hide(); renderSvc(); toast('Pedido publicado.');
  });
  svcLoad();

  /* ================= Notificações ================= */
  const NOTIF_KEY = 'freeart-notif-v1' + KS;
  const N_ICON = { like: 'bi-heart-fill', repost: 'bi-arrow-repeat', follow: 'bi-person-plus-fill', comment: 'bi-chat-fill', message: 'bi-envelope-fill', service: 'bi-briefcase-fill', proposal: 'bi-cash-coin' };
  const N_TABS = {
    todas: () => true, nao: n => !nRead(n),
    curtidas: n => n.type === 'like' || n.type === 'repost', seguidores: n => n.type === 'follow', conversas: n => n.type === 'comment' || n.type === 'message' || n.type === 'proposal'
  };
  const N_EMPTY = {
    todas: ['Nenhuma notificação por aqui. Publique algo ou envie uma proposta!', 'bi-bell-slash'],
    nao: ['Tudo em dia! Você não tem notificações não lidas.', 'bi-check2-circle'],
    curtidas: ['Ainda não há curtidas ou reposts.', 'bi-heart'],
    seguidores: ['Ainda não há novos seguidores.', 'bi-person-plus'],
    conversas: ['Nenhum comentário ou mensagem novos.', 'bi-chat']
  };
  const nState = { base: Date.now(), read: {}, gone: [], extra: [] };
  let nTab = 'todas';
  const N_SEED = [
    { id: 'n1', type: 'like', actor: 'thiagoramos', min: 5, text: 'curtiu sua publicação.', unread: true },
    { id: 'n2', type: 'follow', actor: 'carlasa', min: 40, text: 'começou a seguir você.', unread: true },
    { id: 'n3', type: 'comment', actor: 'ottobarbosa', min: 180, text: 'comentou:', quote: 'Que traço incrível! Vamos colaborar?', unread: true },
    { id: 'n4', type: 'message', actor: 'carlasa', min: 1500, text: 'enviou uma mensagem:', quote: 'Vamos colaborar?' },
    { id: 'n5', type: 'service', min: 1900, text: 'Novo pedido em Artes Visuais:', quote: 'Ilustração de capa para livro infantil', link: '#/servicos' },
    { id: 'n6', type: 'repost', actor: 'ottobarbosa', min: 4300, text: 'repostou sua publicação.' }
  ];
  const N_LINK = /^#\/(servicos|categorias|notificacoes|perfil\/[a-z0-9_]+)?$/;
  function nLoad(){
    try {
      const v = JSON.parse(localStorage.getItem(NOTIF_KEY) || 'null'); if (!v || typeof v !== 'object') return;
      if (typeof v.base === 'number' && isFinite(v.base)) nState.base = v.base;
      if (v.read && typeof v.read === 'object') Object.keys(v.read).forEach(k => { if (v.read[k] === true) nState.read[k] = true; });
      if (Array.isArray(v.gone)) nState.gone = v.gone.filter(x => typeof x === 'string').slice(0, 300);
      if (Array.isArray(v.extra)) v.extra.slice(-100).forEach(n => {
        if (n && typeof n.id === 'string' && N_ICON[n.type] && typeof n.at === 'number' && typeof n.text === 'string' && (n.actor == null || users[n.actor]))
          nState.extra.push({ id: n.id.slice(0, 30), type: n.type, actor: n.actor || null, by: typeof n.by === 'string' ? n.by.slice(0, 40) : null, text: n.text.slice(0, 120), quote: typeof n.quote === 'string' ? n.quote.slice(0, 160) : '', at: n.at, link: typeof n.link === 'string' && N_LINK.test(n.link) ? n.link : null, ref: typeof n.ref === 'string' ? n.ref.slice(0, 80) : null, unread: true });
      });
    } catch {}
  }
  function nSave(){ try { localStorage.setItem(NOTIF_KEY, JSON.stringify({ base: nState.base, read: nState.read, gone: nState.gone, extra: nState.extra })); } catch {} }
  const nAll = () => [...nState.extra, ...N_SEED.filter(n => n.actor !== ME).map(n => ({ ...n, at: nState.base - n.min * 60000 }))].filter(n => !nState.gone.includes(n.id));
  const nRead = n => !n.unread || !!nState.read[n.id];
  function nBadge(){
    const n = nAll().filter(x => !nRead(x)).length, b = $('notifBadge');
    b.firstChild.nodeValue = String(n); b.querySelector('.visually-hidden').textContent = n === 1 ? ' notificação nova' : ' notificações novas'; b.hidden = n === 0;
    return n;
  }
  const nGroup = t => {
    const d = new Date(t), now = new Date(), y = new Date(); y.setDate(now.getDate() - 1);
    return d.toDateString() === now.toDateString() ? 'Hoje' : d.toDateString() === y.toDateString() ? 'Ontem' : 'Anteriores';
  };
  const nActor = n => n.actor ? users[n.actor].name : (n.by || '');

  function nRow(n){
    const row = mk('article', 'notif-row' + (nRead(n) ? '' : ' unread')); row.dataset.id = n.id;
    const main = mk('button', 'notif-main'); main.type = 'button'; main.dataset.act = 'open';
    const av = mk('span', 'notif-av');
    if (n.actor) { const a = mk('span', 'avatar'); a.setAttribute('aria-hidden', 'true'); setAvatar(a, users[n.actor]); av.append(a, Object.assign(mk('span', 'notif-type'), { innerHTML: '<i class="bi ' + N_ICON[n.type] + '" aria-hidden="true"></i>' })); }
    else av.appendChild(Object.assign(mk('span', 'notif-ic'), { innerHTML: '<i class="bi ' + N_ICON[n.type] + '" aria-hidden="true"></i>' }));
    const body = mk('span', 'notif-body'), line = mk('span');
    if (n.actor || n.by) line.append(mk('strong', null, nActor(n)), ' ');
    line.append(n.text); body.appendChild(line);
    if (n.quote) body.appendChild(mk('span', 'notif-quote', n.type === 'comment' || n.type === 'message' ? '“' + n.quote + '”' : n.quote));
    const pp = n.type === 'proposal' && n.ref ? propById(n.ref) : null, mineIn = pp && pp.owner === ME;
    if (n.type === 'proposal' && n.ref) {
      if (!pp) body.appendChild(mk('span', 'notif-quote', 'Esta proposta foi retirada.'));
      else if (mineIn) {
        body.appendChild(mk('span', 'notif-quote', 'Valor: ' + brl(pp.value) + (pp.days ? ' · Prazo: ' + pp.days + (pp.days === 1 ? ' dia' : ' dias') : '')));
        body.appendChild(mk('span', 'notif-quote', '“' + pp.msg + '”'));
        if (pp.status !== 'pendente') body.appendChild(mk('span', 'notif-quote', pp.status === 'aceita' ? 'Você aceitou esta proposta.' : 'Você recusou esta proposta.'));
      }
    }
    body.appendChild(mk('span', 'notif-time', ago_(n.at)));
    main.append(av, body);
    if (!nRead(n)) { const d = mk('span', 'notif-dot'); d.setAttribute('role', 'img'); d.setAttribute('aria-label', 'Não lida'); main.appendChild(d); }
    row.appendChild(main);
    const acts = mk('div', 'notif-acts');
    if (pp && mineIn && pp.status === 'pendente') {
      const a = mk('button', 'fa-btn btn-sm', 'Aceitar'); a.type = 'button'; a.dataset.act = 'accept';
      const r = mk('button', 'fa-btn fa-btn-ghost btn-sm', 'Recusar'); r.type = 'button'; r.dataset.act = 'decline'; acts.append(a, r);
    }
    if (pp && pp.status === 'aceita') { const c = mk('button', 'fa-btn fa-btn-ghost btn-sm', 'Abrir conversa'); c.type = 'button'; c.dataset.act = 'chat'; acts.appendChild(c); }
    if (n.type === 'follow' && n.actor) {
      const f = users[n.actor].followed, b = mk('button', 'fa-btn btn-sm' + (f ? ' is-following' : ''), f ? 'Seguindo' : 'Seguir de volta'); b.type = 'button'; b.dataset.act = 'follow'; acts.appendChild(b);
    }
    const x = mk('button', 'notif-x'); x.type = 'button'; x.dataset.act = 'dismiss'; x.setAttribute('aria-label', 'Remover notificação'); x.innerHTML = '<i class="bi bi-x-lg" aria-hidden="true"></i>';
    acts.appendChild(x); row.appendChild(acts);
    return row;
  }

  function renderNotif(){
    const all = nAll().sort((a, b) => b.at - a.at), unread = nBadge();
    $('notifUnreadN').textContent = unread || '';
    $('notifSub').textContent = unread ? 'Você tem ' + unread + (unread === 1 ? ' notificação não lida.' : ' notificações não lidas.') : 'Você está em dia.';
    $('notifAll').disabled = !unread;
    document.querySelectorAll('#notifTabs [data-ntab]').forEach(t => { const on = t.dataset.ntab === nTab; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    const list = $('notifList'); list.textContent = '';
    const shown = all.filter(N_TABS[nTab]);
    ['Hoje', 'Ontem', 'Anteriores'].forEach(g => {
      const items = shown.filter(n => nGroup(n.at) === g); if (!items.length) return;
      const h = mk('h3', 'notif-group', g), card = mk('div', 'fa-card notif-list'); card.setAttribute('role', 'list');
      items.forEach(n => { const r = nRow(n); r.setAttribute('role', 'listitem'); card.appendChild(r); });
      list.append(h, card);
    });
    $('notifEmpty').hidden = shown.length > 0;
    if (!shown.length) { const [m, i] = N_EMPTY[nTab]; $('notifEmptyMsg').textContent = m; $('notifEmptyIcon').className = 'bi ' + i + ' fs-2 d-block mb-2'; }
  }

  $('notifList').addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const id = b.closest('.notif-row').dataset.id, n = nAll().find(x => x.id === id); if (!n) return;
    const act = b.dataset.act;
    if (act === 'dismiss') { nState.gone.push(id); nState.extra = nState.extra.filter(x => x.id !== id); nSave(); renderNotif(); }
    else if (act === 'follow') { toggleFollow(n.actor); renderNotif(); toast(users[n.actor].followed ? 'Você agora segue ' + users[n.actor].name + '.' : 'Você deixou de seguir ' + users[n.actor].name + '.'); }
    else if (act === 'accept' || act === 'decline') answerProposal(n, act === 'accept');
    else if (act === 'chat') { nState.read[id] = true; nSave(); const p = propById(n.ref); if (p) { renderNotif(); openChat(p.owner === ME ? p.from : p.owner); } }
    else if (act === 'open') {
      nState.read[id] = true; nSave(); nBadge();
      if (n.type === 'proposal') { renderNotif(); return; }
      if (n.link) location.hash = n.link;
      else if (n.type === 'follow') location.hash = '#/perfil/' + n.actor;
      else if (n.type === 'message') { renderNotif(); openChat(n.actor); }
      else location.hash = '#/';   // curtidas, reposts e comentários levam ao feed
    }
  });
  function answerProposal(n, ok){
    const l = readProps(), p = l.find(x => x.id === n.ref);
    if (!p || p.owner !== ME || p.status !== 'pendente') { renderNotif(); return; }
    p.status = ok ? 'aceita' : 'recusada'; p.upd = Date.now(); writeJSON(PROPS_KEY, l);
    nState.read[n.id] = true; nSave();
    pushNotif(p.from, { type: 'proposal', actor: ME, text: ok ? 'aceitou sua proposta para' : 'recusou sua proposta para', quote: p.title, ref: p.id });
    if (ok) {
      chatPush(p.from, { f: p.from, k: 'prop', at: p.at, text: 'Proposta para “' + p.title + '”: ' + brl(p.value) + (p.days ? ' · ' + p.days + (p.days === 1 ? ' dia' : ' dias') : '') + '\n' + p.msg });
      chatPush(p.from, { f: ME, text: 'Aceitei sua proposta! Vamos combinar os detalhes por aqui.' });
      chatPreviews();
    }
    renderNotif();
    toast(ok ? 'Proposta aceita. Conversa aberta com ' + users[p.from].name + '.' : 'Proposta recusada.');
    if (ok) openChat(p.from);
  }
  $('notifAll').addEventListener('click', () => {
    nAll().forEach(n => { if (!nRead(n)) nState.read[n.id] = true; }); nSave(); renderNotif(); toast('Tudo marcado como lido.');
  });
  const nTabEls = [...document.querySelectorAll('#notifTabs [data-ntab]')];
  nTabEls.forEach((t, i) => {
    t.addEventListener('click', () => { nTab = t.dataset.ntab; renderNotif(); });
    t.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
      e.preventDefault(); const nx = nTabEls[(i + d + nTabEls.length) % nTabEls.length]; nTab = nx.dataset.ntab; renderNotif(); nx.focus();
    });
  });

  /* novas notificações (simuladas): alguém curte o seu post / vê a sua proposta */
  function nAdd(n){
    nState.extra.push({ id: 'x' + Date.now() + Math.floor(Math.random() * 1000), at: Date.now(), actor: null, by: null, quote: '', link: null, unread: true, ...n });
    nState.extra = nState.extra.slice(-100); nSave(); nBadge(); if (notifMode) renderNotif();
  }
  function onPublished(){
    const who = ['thiagoramos', 'carlasa', 'ottobarbosa', 'marianatavares'].filter(x => x !== ME), h = who[Math.floor(Math.random() * who.length)];
    setTimeout(() => { nAdd({ type: 'like', actor: h, text: 'curtiu sua publicação.' }); toast(users[h].name + ' curtiu sua publicação.'); }, 4000);
  }
  function onProposal(sv){
    setTimeout(() => { nAdd({ type: 'service', by: sv.by, text: 'visualizou sua proposta para', quote: sv.title, link: '#/servicos' }); }, 5000);
  }
  nLoad(); nBadge();
  chatPreviews();
  /* se a outra conta estiver aberta em outra aba, tudo se atualiza sozinho */
  window.addEventListener('storage', e => {
    if (e.key === 'freeart-notif-v1-' + ME) { nState.extra = []; nLoad(); nBadge(); if (notifMode) renderNotif(); }
    else if (e.key === PROPS_KEY) { if (svcMode) renderSvc(); if (notifMode) renderNotif(); }
    else if (e.key === CHAT_KEY) { chatRender(); chatPreviews(); }
  });

  /* ================= Ajuda ================= */
  const HELP = [
    { t: 'Primeiros passos', q: 'O que é o FreeArt?', a: ['O FreeArt é um museu virtual e rede social para artistas independentes: você expõe suas obras, segue outros artistas e é descoberto por quem procura arte.'] },
    { t: 'Primeiros passos', q: 'Como navegar pelo site?', a: ['Use a barra de cima: Início (feed), Categorias, Serviços, Notificações e Ajuda. Seu perfil fica na coluna da esquerda.'] },
    { t: 'Publicar', q: 'Como publicar uma obra?', a: ['Clique em Publicar sua arte na barra de cima.', 'Escreva a descrição, escolha a categoria e, se quiser, anexe uma imagem.', 'Confirme em Publicar. A obra aparece no topo do feed e, para apagar, use os três pontinhos do post.'] },
    { t: 'Publicar', q: 'Para que serve a categoria do post?', a: ['A categoria organiza sua obra e permite que ela seja encontrada na aba Categorias, em um feed só com aquele tipo de arte.'] },
    { t: 'Perfil', q: 'Como editar minha foto, capa e bio?', a: ['Abra seu perfil e clique em Editar perfil. Dá para trocar foto e capa (com recorte), nome, bio e especialidade.'] },
    { t: 'Perfil', q: 'Como seguir outro artista?', a: ['Passe o mouse sobre a foto ou o nome da pessoa para ver o mini perfil e clique em Seguir. Você também pode seguir direto na página do perfil.'] },
    { t: 'Categorias', q: 'Como filtrar o feed por categoria?', a: ['Abra Categorias e escolha uma delas na gaveta. O feed passa a mostrar só aquele tipo de post, com uma faixa indicando que você está em uma categoria. Use Voltar ao feed para sair.'] },
    { t: 'Serviços', q: 'Como enviar uma proposta para um serviço?', a: ['Em Serviços, abra o pedido que te interessa e clique em Enviar proposta.', 'Informe valor, prazo e uma mensagem e confirme.', 'Você acompanha suas propostas na aba Enviadas.'] },
    { t: 'Serviços', q: 'Como pedir um serviço a um artista?', a: ['Em Serviços, clique em Novo pedido, descreva o que precisa, a categoria e o orçamento. Artistas poderão enviar propostas.'] },
    { t: 'Notificações', q: 'O que aparece nas notificações?', a: ['Curtidas, novos seguidores, conversas e movimentos dos seus serviços. Use as abas para filtrar e Marcar todas como lidas para zerar o contador.'] },
    { t: 'Segurança', q: 'Como denunciar um conteúdo ou perfil?', a: ['Use o formulário de contato abaixo, escolha o assunto Denúncia e informe o @ do perfil ou o link do post.'] },
    { t: 'Segurança', q: 'Como alternar entre modo claro e escuro?', a: ['Use o botão Claro/Escuro no canto direito da barra de cima. A escolha fica salva neste navegador.'] }
  ];
  let helpBuilt = false;
  function renderHelp(){
    if (helpBuilt) return;
    helpBuilt = true;
    const list = $('helpList'); let last = null;
    HELP.forEach(it => {
      if (it.t !== last) { list.append(mk('div', 'cat-eyebrow help-group', it.t)); last = it.t; }
      const d = mk('details', 'help-q'), sm = mk('summary');
      const ic = mk('i', 'bi bi-chevron-down'); ic.setAttribute('aria-hidden', 'true');
      sm.append(mk('span', '', it.q), ic);
      const ans = mk('div', 'help-a');
      if (it.a.length > 1) { const ol = mk('ol'); it.a.forEach(x => ol.append(mk('li', '', x))); ans.append(ol); }
      else ans.append(mk('p', 'mb-0', it.a[0]));
      d.append(sm, ans); list.append(d);
    });
  }
  $('helpMsg').addEventListener('input', () => { $('helpCount').textContent = $('helpMsg').value.length + '/600'; $('helpErr').textContent = ''; });
  $('helpForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('helpMsg').value.trim();
    if (v.length < 10) { $('helpErr').textContent = 'Escreva pelo menos 10 caracteres.'; $('helpMsg').focus(); return; }
    $('helpMsg').value = ''; $('helpCount').textContent = '0/600'; $('helpErr').textContent = '';
    toast('Mensagem enviada! Respondemos em até 2 dias úteis.');
  });

  $('navLogout').addEventListener('click', e => { e.preventDefault(); AUTH.logout(); });

  /* ================= Início ================= */
  // posts salvos (de todas as contas) voltam para o feed, do mais novo ao mais antigo
  [...posts].reverse().forEach(r => { const a = buildPost(r); if (a) feed.prepend(a); });
  loadMe();
  paintMe();
  route();
})();

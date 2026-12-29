{
const PLANS = window.PLANS.sort((x, y) => x.no - y.no);
let P = PLANS[0];
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  // Sınıf, takvim biçimi ve seçili tema ortak; diğer her şey temaya özel
  key: k => (['cls', 'cal', 'tema'].includes(k) ? 'plan-' : `plan-t${P.no}-`) + k,
  get(k, d) { try { const v = localStorage.getItem(this.key(k)); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(this.key(k), JSON.stringify(v)); } catch {} }
};
P = PLANS.find(x => x.no === store.get('tema', 0)) || P;
const weeks = () => Math.max(...P.days.map(d => d.week));
const L = n => P.lessons.find(l => l.n === n);
const dayOf = n => P.days.find(d => d.lessons.includes(n));
let cls = store.get('cls', P.classes[0].id);
const C = () => P.classes.find(c => c.id === cls);
let allDone = store.get('done2', {});
let done = allDone[cls] || (allDone[cls] = {});
const lab = d => `${d.week}. Hafta · ${C().days[d.slot]}`;
const WD = ['Pazartesi','Salı','Çarşamba','Perşembe','Cuma'];
const clsBar = () => `<div class="bar seg" role="group" aria-label="Sınıf">${P.classes.map(c => `<button data-cls="${c.id}" aria-pressed="${c.id===cls}">${c.name}</button>`).join('')}<span class="crumb" style="margin-left:10px">${esc(C().name)}: ${['A','B','C'].map(k=>C().days[k]+' '+P.slots.find(x=>x.id===k).size+' saat').join(', ')}</span></div>`;
const skillColor = s => (P.skills.find(k => k.id === s) || {}).color || 'var(--soft)';
// İngilizce metinler lang="en" ile işaretlenir, sesli okuyucular doğru okusun
const en = s => `<span lang="en">${esc(s)}</span>`;
const chip = s => `<span class="chip" style="background:${skillColor(s)}">${esc((P.skills.find(k=>k.id===s)||{}).name||s)}</span>`;
const codes = l => l.outcomes.join(', ');
const defter = l => `Ders ${l.n} · ${l.title} · Kazanım: ${codes(l)}`;
// Materyaller sitedeki "materyal" klasöründe, Türkçe harfsiz ve boşluksuz adlarla durur
const TR = { 'ç':'c','Ç':'C','ğ':'g','Ğ':'G','ı':'i','İ':'I','ö':'o','Ö':'O','ş':'s','Ş':'S','ü':'u','Ü':'U' };
const dosya = p => 'materyal/' + p.split('/').pop().replace(/[çÇğĞıİöÖşŞüÜ]/g, c => TR[c]).replace(/[^A-Za-z0-9._-]+/g, '_');
const tur = p => /\.pdf$/i.test(p) ? 'PDF' : /\.pptx?$/i.test(p) ? 'sunu, iner' : /\.(jpe?g|png)$/i.test(p) ? 'resim' : /\.mp4$/i.test(p) ? 'video' : /\.mp3$/i.test(p) ? 'ses' : 'dosya';
// Üstünde okul adı yazan kâğıtlar siteye konmadı, yalnız adı görünür
const SITEDE_YOK = /Exam_Practice/;
const lk = (t, p) => p && SITEDE_YOK.test(p) ? `<span class="lk" title="${esc(p)}">${esc(t)} <small>(bilgisayarda)</small></span>` : p ? `<a class="lk" href="${esc(dosya(p))}" target="_blank" rel="noopener" title="${esc(p)}">${esc(t)} <small>(${tur(p)})</small></a>` : `<span class="lk">${esc(t)}</span>`;
const links = l => (l.videolar || []).map(v => `<a class="lk" href="https://youtu.be/${esc(v.id)}" target="_blank" rel="noopener"><span lang="en">${esc(v.t)}</span> <small>(YouTube)</small></a>`).join('') + (l.links || []).map(x => lk(x.t, x.path)).join('');
const film = l => (l.videolar || []).map(v => `<figure class="film"><iframe src="https://www.youtube-nocookie.com/embed/${esc(v.id)}?rel=0" title="${esc(v.t)}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>${v.not ? `<figcaption>${esc(v.not)}</figcaption>` : ''}</figure>`).join('');
let weekNo = store.get('week', 1);
let dayId = store.get('day', P.days[0].id);

// Tema seçici ve beceri listesi
const TAB = ['--pink', '--lav', '--mint', '--sun', '--sky', '--peach'];
function chrome() {
  $('#skills').innerHTML = P.skills.map(s => `<button class="nav" data-v="skill-${s.id}"><span class="chip" style="background:${s.color}">${esc(s.name)}</span></button>`).join('');
  $('#skillhead').textContent = `Tema ${P.no} · Beceriler`;
  $('#tema').innerHTML = PLANS.map(x => `<option value="${x.no}" ${x === P ? 'selected' : ''}>Tema ${x.no} · ${esc(x.name)}</option>`).join('');
  $('#tabs').innerHTML = PLANS.map((x, i) => `<button data-tema="${x.no}" aria-pressed="${x === P}" title="${esc(x.name)}" style="background:var(${TAB[i % TAB.length]})">Tema ${x.no}</button>`).join('');
  document.title = `Tema ${P.no} · Ders Planlayıcı`;
}
function setTema(no) {
  P = PLANS.find(x => x.no === no) || P; store.set('tema', P.no);
  allDone = store.get('done2', {}); done = allDone[cls] || (allDone[cls] = {});
  weekNo = store.get('week', 1); dayId = store.get('day', P.days[0].id); sel = 1;
  const sekme = $('#tabs').contains(document.activeElement), acik = $('#side').classList.contains('open');
  chrome(); menu(false);
  for (const k in yer) delete yer[k];
  if (/^#(ders|skill)-/.test(location.hash)) git('plans'); else { render(); if (acik) basa(); }
  if (sekme) $(`[data-tema="${P.no}"]`).focus({ preventScroll: true });
}

function head(crumb, title, quote, who) {
  return `<div class="crumb">${esc(crumb)}</div><div class="top"><div><h1>${title}</h1><p class="quote">“${esc(quote)}”</p><div class="who">${esc(who)}</div></div></div>`;
}
function weekBar(prefix) {
  return `<div class="bar"><button data-wk="-1" aria-label="Önceki hafta">‹</button><b>${weekNo}. Hafta</b><span class="crumb">Ders ${P.days.filter(d=>d.week===weekNo).flatMap(d=>d.lessons)[0]}–${P.days.filter(d=>d.week===weekNo).flatMap(d=>d.lessons).at(-1)}</span><button data-wk="1" aria-label="Sonraki hafta">›</button></div>`;
}

function stepsHTML(l) {
  return `<ol class="steps">${l.steps.map(s => `<li><span class="m">${s[0]} dk</span> · ${esc(s[1])}</li>`).join('')}</ol>`;
}

function detail(l) {
  const d = dayOf(l.n);
  return `<div class="detail">
    <div class="top"><div><h2>Ders ${l.n} · ${en(l.title)}</h2><div class="crumb">${esc(C().name)} · ${esc(lab(d))} · 35 dakika · ${l.skills.map(chip).join(' ')}</div></div>
    <label class="isl"><input type="checkbox" class="done" data-done="${l.n}" ${done[l.n]?'checked':''}> İşlendi</label></div>
    <p class="ican" lang="en">I can ${esc(l.ican)}</p>
    <div class="kv"><b>Kazanım</b> <strong>${esc(codes(l))}</strong></div>
    <div class="kv"><b>Dil hedefi</b> ${esc(l.target)}</div>
    ${l.book ? `<div class="kv"><b>Ders kitabı</b> ${esc(l.book)}</div>` : ''}
    <h3>Akış</h3>${stepsHTML(l)}
    <div class="kv"><b>Hazırla</b> ${esc(l.gather)}</div>
    ${l.copies ? `<div class="kv"><b>Fotokopi</b> ${esc(l.copies)}</div>` : ''}
    <div class="kv"><b>Materyal</b> ${links(l) || '<span class="crumb">Ders kitabı ve tahta</span>'}</div>
    ${film(l)}
    ${l.diff ? `<div class="kv"><b>Farklılaştırma</b> ${esc(l.diff)}</div>` : ''}
    <div class="kv"><b>Kontrol</b> ${esc(l.check)}</div>
    ${l.hw ? `<div class="kv"><b>Ödev</b> ${esc(l.hw)}</div>` : ''}
    ${l.note ? `<div class="kv"><b>Not</b> ${esc(l.note)}</div>` : ''}
  </div>`;
}

function listDetail(nums, sel, title, crumb, quote, who, back) {
  const cur = nums.includes(sel) ? sel : nums[0];
  return head(crumb, title, quote, who) + clsBar() + `<div class="bar">${back||''}</div>
  <div class="days"><div class="list">${nums.map(n => { const l = L(n); return `<button data-open="${n}" ${n===cur?'aria-current="true"':''}><b>Ders ${n}</b> ${done[n]?'<span class="ok">✓</span>':''}<small lang="en">${esc(l.title)}</small></button>`; }).join('')}</div>
  ${detail(L(cur))}</div>`;
}

// Telefonda günler yan yana sayfalar hâlinde durur, sağa sola kaydırılır
const TEL = matchMedia('(max-width:700px)');
const gunBar = () => `<div class="bar seg gunbar">${P.days.filter(d => d.week === weekNo).map(d => `<button data-day="${d.id}" aria-pressed="${d.id===dayId}">${esc(C().days[d.slot])}</button>`).join('')}</div>`;
function gunler(icerik) {
  if (P.days.find(d => d.id === dayId)?.week !== weekNo) dayId = P.days.find(d => d.week === weekNo).id;
  return `<div class="gunsatir">${clsBar()}<div class="gunust">${weekBar()}</div></div>${gunBar()}
  <div class="gunler" role="group" aria-label="Günler">${P.days.map(d => `<section class="gun" data-gun="${d.id}" data-hafta="${d.week}" aria-label="${esc(lab(d))}"><h2 class="alt">${esc(C().days[d.slot])} <small>${d.week}. Hafta · ${d.lessons.length} ders</small></h2>${d.lessons.map(n => icerik(L(n))).join('')}</section>`).join('')}</div>`;
}
const dersAd = l => `<button class="nav ttl" data-open="${l.n}">Ders ${l.n} · ${en(l.title)} ${done[l.n]?'<span class="ok">✓</span>':''}</button><div style="margin:3px 0">${l.skills.map(chip).join(' ')}</div>`;
const haftaKart = l => `<div class="gd">${dersAd(l)}<div class="crumb" lang="en">I can ${esc(l.ican)}</div><div class="kod">${esc(codes(l))}</div><div>${links(l)}</div></div>`;
const planKart = l => `<div class="gd">${dersAd(l)}<p class="ican" lang="en">I can ${esc(l.ican)}</p><div class="kv"><b>Kazanım</b> <strong>${esc(codes(l))}</strong></div><h3>Adımlar</h3><ol class="steps">${l.steps.map(s => `<li>${esc(s[1].split(':')[0])}, ${s[0]} dk</li>`).join('')}</ol><div class="kv"><b>Hazırla</b> ${esc(l.gather)}</div>${links(l) ? `<div class="kv">${links(l)}</div>` : ''}${l.graded ? `<div class="kv"><b>Değerlendirme</b> ${esc(l.graded)}</div>` : ''}</div>`;
const kaydir = (g, davranis) => { const s = $('#view .gunler'), e = s?.querySelector(`[data-gun="${g}"]`); if (e) s.scrollTo({ left: e.offsetLeft - s.offsetLeft, behavior: davranis }); };
let durus;
function kaydirildi(s) {
  const g = [...s.children].reduce((x, y) => Math.abs(y.offsetLeft - s.offsetLeft - s.scrollLeft) < Math.abs(x.offsetLeft - s.offsetLeft - s.scrollLeft) ? y : x);
  if (g.dataset.gun !== dayId) {
    dayId = g.dataset.gun; weekNo = +g.dataset.hafta;
    store.set('week', weekNo); store.set('day', dayId);
    $('#view .gunust').innerHTML = weekBar(); $('#view .gunbar').outerHTML = gunBar();
  }
  // Uzun günden kısa güne geçince ekran boş kalmasın
  clearTimeout(durus);
  durus = setTimeout(() => { if (s.isConnected && g.getBoundingClientRect().bottom < innerHeight * .4) $('#view .gunsatir').scrollIntoView(); }, 160);
}

const views = {
  week() {
    if (TEL.matches) return head('‹ Ünite Takvimi', 'Bu <em>Hafta</em>', P.quotes[0][0], P.quotes[0][1]) + gunler(haftaKart);
    const ds = P.days.filter(d => d.week === weekNo);
    return head('‹ Ünite Takvimi', 'Bu <em>Hafta</em>', P.quotes[0][0], P.quotes[0][1]) + clsBar() + weekBar() +
    `<p class="crumb">Bir derse dokunun, ayrıntısı açılır. Haftada 10 saat: 4 + 3 + 3.</p>
    <div class="scroll"><table class="grid" style="min-width:720px"><thead><tr>${ds.map(d => `<th><small>${P.slots.find(x=>x.id===d.slot).size} ders</small><strong>${esc(C().days[d.slot])}</strong></th>`).join('')}</tr></thead>
    <tbody><tr>${ds.map(d => `<td>${d.lessons.map(n => { const l = L(n); return `<div style="border-bottom:1px solid var(--soft);padding:6px 0 10px">
      <button class="nav ttl" data-open="${n}">Ders ${n} · ${en(l.title)} ${done[n]?'<span class="ok">✓</span>':''}</button>
      <div style="margin:3px 0">${l.skills.map(chip).join(' ')}</div>
      <div class="crumb" lang="en">I can ${esc(l.ican)}</div><div style="font-size:12px;font-weight:600;margin:3px 0">${esc(codes(l))}</div><div>${links(l)}</div></div>`; }).join('')}</td>`).join('')}</tr></tbody></table></div>`;
  },
  plans() {
    if (TEL.matches) return head('‹ Ünite Takvimi', 'Ders <em>Planları</em>', P.quotes[1][0], P.quotes[1][1]) + gunler(planKart);
    const ds = P.days.filter(d => d.week === weekNo);
    if (!ds.find(d => d.id === dayId)) dayId = ds[0].id;
    const day = ds.find(d => d.id === dayId), ls = day.lessons.map(L);
    const row = (name, f) => `<tr><td class="name">${name}</td>${ls.map(l => `<td>${f(l)}</td>`).join('')}</tr>`;
    return head('‹ Ünite Takvimi · ' + C().name + ' · ' + lab(day), 'Ders <em>Planları</em>', P.quotes[1][0], P.quotes[1][1]) + clsBar() + weekBar() +
    `<div class="bar seg">${ds.map(d => `<button data-day="${d.id}" aria-pressed="${d.id===dayId}">${esc(C().days[d.slot])}</button>`).join('')}</div>
    <div class="scroll"><table class="grid" style="min-width:${ls.length*190+130}px"><thead><tr><th class="tema"><strong>Tema ${P.no}</strong><small lang="en">${esc(P.name)}</small></th>${ls.map(l => `<th><small>${l.skills.map(s=>(P.skills.find(k=>k.id===s)||{}).name).join(' · ')}</small><strong>Ders ${l.n}</strong></th>`).join('')}</tr></thead><tbody>
    ${row('I can', l => en('I can ' + l.ican))}
    ${row('Kazanım', l => `<b>${esc(codes(l))}</b>`)}
    ${row('Ders', l => `<button class="nav ttl" data-open="${l.n}">${en(l.title)}</button>`)}
    ${row('Adımlar', l => `<ol>${l.steps.map(s => `<li>${esc(s[1].split(':')[0])}, ${s[0]} dk</li>`).join('')}</ol>`)}
    ${row('Fotokopi ve materyal', l => esc(l.gather))}
    ${row('Bağlantılar', l => links(l))}
    ${row('Değerlendirme', l => esc(l.graded || ''))}
    </tbody></table></div>
    <p class="crumb" style="margin-top:10px">Materyal adına dokununca dosya açılır: PDF'ler yeni sekmede görünür, sunular bilgisayara iner.</p>`;
  },
  unit() {
    const mode = store.get('cal', 'cal');
    const seg = `<div class="bar seg"><button data-cal="cal" aria-pressed="${mode==='cal'}">Takvim</button><button data-cal="agenda" aria-pressed="${mode==='agenda'}">Ajanda</button></div>`;
    const cell = (w, wd) => P.classes.map(c => { const k = Object.keys(c.days).find(k => c.days[k] === wd); if (!k) return ''; const d = P.days.find(x => x.week === w && x.slot === k); if (!d) return ''; const dn = allDone[c.id] || {};
      return `<div class="crumb" style="margin-top:6px;font-weight:700">${c.name}</div>` + d.lessons.map(n => `<button class="ev" data-open="${n}" data-c="${c.id}" style="border-left-color:${skillColor(L(n).skills[0])};background:${skillColor(L(n).skills[0])}">Ders ${n} · ${en(L(n).title)} ${dn[n]?'✓':''}</button>`).join(''); }).join('');
    const body = mode === 'cal'
      ? Array.from({ length: weeks() }, (_, i) => i + 1).map(w => `<h2 class="alt" style="margin:18px 0 6px">${w}. Hafta</h2><div class="scroll"><div class="cal" style="min-width:760px">${WD.map(wd => `<div><h3>${wd}</h3>${cell(w, wd) || '<span class="crumb">Ders yok</span>'}</div>`).join('')}</div></div>`).join('')
      : `<div class="card">${P.days.map(d => `<div style="display:grid;grid-template-columns:150px minmax(0,1fr);gap:10px;padding:8px 0;border-bottom:1px solid var(--soft)"><b class="hand" style="font-size:22px">${esc(lab(d))}</b><div>${d.lessons.map(n => `<div><button class="nav ttl" data-open="${n}">Ders ${n} · ${en(L(n).title)}</button> <span class="crumb">${esc(L(n).target)}</span></div>`).join('')}</div></div>`).join('')}</div>`;
    const tot = Object.keys(done).filter(k => done[k]).length;
    return head('Ünite görünümü', `Tema ${P.no} <em>Takvimi</em>`, P.quotes[2][0], P.quotes[2][1]) +
      `<p>${esc(P.unit.title)} · ${esc(P.unit.book)} · ${P.lessons.length} ders × 35 dk · ${P.classes.map(c=>`${c.name}: <b>${Object.values(allDone[c.id]||{}).filter(Boolean).length}/${P.lessons.length}</b>`).join(' · ')} ders işlendi</p>` + (mode==='agenda'?clsBar():'') + seg + body;
  },
  defter() {
    return head('Notlar ve yapılacaklar', 'Sınıf <em>Defteri</em>', P.quotes[5][0], P.quotes[5][1]) + clsBar() +
    `<p class="crumb">Her dersin konusu ve yıllık plandaki kazanım kodları. Defterinize yazmak için çıktısını alabilirsiniz.</p>
    <table class="grid stack"><thead><tr><th>Ders</th><th>Gün</th><th>Konu</th><th>Kazanım kodları</th></tr></thead><tbody>
    ${P.lessons.map(l => `<tr><td><b>${l.n}</b> ${done[l.n]?'<span class="ok">✓</span>':''}</td><td>${esc(lab(dayOf(l.n)))}</td><td lang="en">${esc(l.title)}</td><td><b>${esc(codes(l))}</b></td></tr>`).join('')}
    </tbody></table>
    `;
  },
  copies() {
    const c = store.get('copies', {});
    return head('Notlar ve yapılacaklar', 'Fotokopi ve <em>Hazırlık</em>', P.quotes[3][0], P.quotes[3][1]) +
    `<div class="card todo">${P.lessons.filter(l => l.copies || l.prep).map(l => `<label><input type="checkbox" data-copy="${l.n}" ${c[l.n]?'checked':''}><span><b>Ders ${l.n}</b> · ${esc(l.copies || '')}${l.prep ? ` <span class="crumb">· ${esc(l.prep)}</span>` : ''}</span></label>`).join('')}</div><h2 class="alt" style="margin:22px 0 8px">Yedek materyaller</h2><div class="card">${P.extras.map(x=>`<p style="margin:6px 0"><b>${esc(x.t)}</b> · ${esc(x.note)} ${x.path ? lk('Aç', x.path) : ''}</p>`).join('')}</div>`;
  },
  notes() {
    return head('Notlar ve yapılacaklar', '<em>Notlar</em>', P.quotes[4][0], P.quotes[4][1]) +
    `<div class="notes"><textarea id="notes" aria-label="Notlarım" placeholder="Sınıflara göre notlar, eksik kalan dersler, hatırlatmalar…">${esc(store.get('notes',''))}</textarea><p class="crumb">Notlar yalnızca bu tarayıcıda saklanır.</p></div>`;
  },
  outcomes() {
    return head('Plan kontrolü', 'Kazanımlar ve <em>Kontrol</em>', P.quotes[5][0], P.quotes[5][1]) +
    `<div class="card"><h2 class="alt">Kazanımların dağılımı</h2><div class="scroll"><table class="grid"><thead><tr><th>Kazanım</th><th>Dersler</th></tr></thead><tbody>
    ${P.outcomes.map(o => `<tr><td><b>${esc(o.code)}</b> ${esc(o.text)}</td><td>${P.lessons.filter(l=>l.outcomes.includes(o.code)).map(l=>`<button class="lk" data-open="${l.n}">${l.n}</button>`).join('')}</td></tr>`).join('')}
    </tbody></table></div></div>
    <div class="card" style="margin-top:16px"><h2 class="alt">Teslim öncesi kontrol</h2>${P.checks.map(c => `<p><span class="ok">✓</span> <b>${esc(c[0])}</b>: ${esc(c[1])}</p>`).join('')}</div>`;
  }
};

let current = 'week', sel = 1;

function printContent() {
  if (current === 'plans') {
    const day = P.days.find(d => d.id === dayId);
    return { name: `Tema${P.no}_${C().name.replace('/','')}_${day.week}Hafta_${C().days[day.slot]}`, title: `${C().name} · ${lab(day)} · Tema ${P.no} ders planı`,
      html: day.lessons.map(n => detail(L(n))).join('') };
  }
  if (current === 'lesson') return { name: `Tema${P.no}_Ders${sel}`, title: `Tema ${P.no} · Ders ${sel}`, html: detail(L(sel)) };
  const v = document.createElement('div'); v.innerHTML = $('#view').innerHTML;
  v.querySelectorAll(`.printbar,.bar,.quote,.who,.crumb,.list,.gun:not([data-hafta="${weekNo}"])`).forEach(e => e.remove());
  const t = { week: 'Bu_Hafta', unit: 'Unite_Takvimi', defter: 'Sinif_Defteri', copies: 'Fotokopi_Listesi', outcomes: 'Kazanimlar', notes: 'Notlar' }[current] || current;
  return { name: `Tema${P.no}_${C().name.replace('/','')}_${t}`, title: `${C().name} · Tema ${P.no}`, html: v.innerHTML };
}
function printView(btn) {
  const st = btn.parentElement.querySelector('[data-ps]');
  const c = printContent();
  const css = [...document.querySelectorAll('style')].map(x => x.textContent).join('\n');
  const doc = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>${esc(c.title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>${css}
:root{color-scheme:light}body{background:#fff;padding:16px;font-size:13px}button,input[type=checkbox],label:has(.done){display:none!important}.lk{display:inline;border:0;padding:0 8px 0 0}
.detail{border:1.5px solid #222;background:#fff;break-inside:avoid;margin:0 0 14px;padding:12px 14px}.ican{font-size:19px}.steps li{margin:1px 0}
h1{font-size:34px}table.grid{font-size:12px}.cal{grid-template-columns:repeat(5,1fr)!important}.cal>div{min-height:0}.scroll{overflow:visible}.scroll>*{min-width:0!important}
.gunler{display:block}.gun{margin:0 0 16px}.ttl{display:block!important;border:0;min-height:0}.film{display:none}
@page{size:A4;margin:12mm}@media print{body{padding:0}}</style></head>
<body><h2 style="font:700 18px Inter,sans-serif;margin:0 0 10px">${esc(c.title)}</h2>${c.html}
</body></html>`;
  // Yalnız plan yazdırılsın diye gizli bir çerçeve kullanılır
  document.querySelector('#pf')?.remove();
  const f = document.createElement('iframe'); f.id = 'pf'; f.title = 'Çıktı';
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  st.textContent = 'Hazırlanıyor…';
  f.onload = async () => { try { await Promise.race([f.contentDocument.fonts.ready, new Promise(r => setTimeout(r, 2500))]); } catch {} st.textContent = ''; f.contentWindow.focus(); f.contentWindow.print(); };
  f.srcdoc = doc; document.body.append(f);
}

// Yeni sayfaya geçince başına gidilir; geri tuşunda kalınan yere dönülür
const yer = {};
let ileri = false;
function git(h) {
  const eski = location.hash.slice(1);
  yer[eski] = scrollY;
  if (eski === h) { render(); basa(); } else { ileri = true; location.hash = h; }
}
function basa() {
  const d = $('#view .detail');
  if (d && (current === 'lesson' || current.startsWith('skill-'))) {
    const y = d.getBoundingClientRect().top;
    if (y < 0 || y > innerHeight / 2) d.scrollIntoView();
  } else scrollTo(0, 0);
  const b = d ? d.querySelector('h2') : $('#view h1');
  b.tabIndex = -1; b.focus({ preventScroll: true });
}
function menu(ac) {
  $('#side').classList.toggle('open', ac);
  $('#menu').setAttribute('aria-expanded', ac);
  $('#menu').textContent = ac ? 'Menüyü kapat' : 'Menü';
}

function render() {
  // Sayfa yeniden çizilince klavye odağı aynı düğmede kalsın
  const o = document.activeElement, oz = $('#view').contains(o) && Object.entries(o.dataset)[0];
  let h = location.hash.slice(1);
  if (/^ders-\d+$/.test(h)) { current = 'lesson'; sel = +h.slice(5); if (!dayOf(sel)) sel = 1; }
  else if (/^skill-\w+$/.test(h)) { current = h; }
  else current = views[h] ? h : 'week';
  let html;
  if (current === 'lesson') { const d = dayOf(sel); weekNo = d.week; dayId = d.id; html = listDetail(P.lessons.map(l=>l.n), sel, 'Ders <em>Ayrıntısı</em>', '‹ Ders Planları', P.quotes[6][0], P.quotes[6][1], `<button data-go="plans">‹ Ders Planlarına dön</button>`); }
  else if (current.startsWith('skill-')) {
    const s = P.skills.find(k => 'skill-' + k.id === current);
    const nums = P.lessons.filter(l => l.skills.includes(s.id)).map(l => l.n);
    html = listDetail(nums, store.get('sel-' + s.id, nums[0]), `${esc(s.name)} <em>planları</em>`, 'Beceri: ' + s.name, P.quotes[7][0], P.quotes[7][1]);
  } else html = views[current]();
  const pb = `<div class="bar printbar"><button data-print="1">Çıktı al</button><span class="crumb" data-ps></span></div>`;
  $('#view').innerHTML = pb + html + pb;
  const serit = $('#view .gunler');
  if (serit) { kaydir(dayId, 'instant'); serit.addEventListener('scroll', () => kaydirildi(serit), { passive: true }); }
  document.querySelectorAll('aside .nav').forEach(b => b.setAttribute('aria-current', b.dataset.v === current || (current==='lesson' && b.dataset.v==='plans')));
  store.set('week', weekNo); store.set('day', dayId);
  if (oz) $('#view').querySelector(`[data-${oz[0]}="${CSS.escape(oz[1])}"]`)?.focus({ preventScroll: true });
}
document.addEventListener('click', e => {
  const t = e.target.closest('button,[data-open]'); if (!t) return;
  if (t.dataset.tema) setTema(+t.dataset.tema);
  else if (t.dataset.v) { menu(false); git(t.dataset.v); }
  else if (t.dataset.cls) { cls = t.dataset.cls; done = allDone[cls] || (allDone[cls] = {}); store.set('cls', cls); render(); }
  else if (t.dataset.open) {
    if (t.dataset.c && t.dataset.c !== cls) { cls = t.dataset.c; done = allDone[cls] || (allDone[cls] = {}); store.set('cls', cls); }
    if (current.startsWith('skill-')) { const s = current.slice(6); store.set('sel-' + s, +t.dataset.open); render(); basa(); }
    else git('ders-' + t.dataset.open);
  }
  else if (t.dataset.wk) { weekNo = Math.min(weeks(), Math.max(1, weekNo + +t.dataset.wk)); dayId = P.days.find(d=>d.week===weekNo).id; render(); }
  else if (t.dataset.day) { if ($('#view .gunler')) kaydir(t.dataset.day, matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth'); else { dayId = t.dataset.day; render(); } }
  else if (t.dataset.cal) { store.set('cal', t.dataset.cal); render(); }
  else if (t.dataset.go) git(t.dataset.go);
  else if (t.dataset.print) printView(t);
  else if (t.id === 'menu') menu(!$('#side').classList.contains('open'));
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'tema') setTema(+t.value);
  if (t.dataset.done) { done[t.dataset.done] = t.checked; store.set('done2', allDone); }
  if (t.dataset.copy) { const c = store.get('copies', {}); c[t.dataset.copy] = t.checked; store.set('copies', c); }
});
document.addEventListener('input', e => { if (e.target.id === 'notes') store.set('notes', e.target.value); });
TEL.addEventListener('change', render);
addEventListener('hashchange', () => {
  render();
  if (ileri) { ileri = false; basa(); } else scrollTo(0, yer[location.hash.slice(1)] || 0);
});
addEventListener('keydown', e => { if (e.key === 'Escape' && $('#side').classList.contains('open')) { menu(false); $('#menu').focus(); } });
chrome();
render();
}

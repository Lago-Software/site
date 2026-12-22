/* Refonte 2026 : interactions de l'accueil et des tarifs. Aucune donnée n'est envoyée. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var I = {}; try { var _j = document.getElementById('rf-i18n'); if (_j) I = JSON.parse(_j.textContent) || {}; } catch (x) { I = {}; }
  var LS = function (k, d) { return (I.s && I.s[k]) || d; };
  var eur = function (v) { return v.toLocaleString(I.loc || 'fr-FR', { style: 'currency', currency: 'EUR' }); };

  /* apparitions progressives */
  var rev = $$('[data-reveal]');
  if ('IntersectionObserver' in window && document.documentElement.classList.contains('js')) {
    var ro = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    rev.forEach(function (s) { ro.observe(s); });
  } else rev.forEach(function (s) { s.classList.add('in'); });

  /* compteurs animés */
  var cnt = $$('[data-count]');
  if (cnt.length && 'IntersectionObserver' in window && !reduce) {
    var co = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        var el = e.target, to = +el.dataset.count, t0 = null;
        el.textContent = '0';
        var tick = function (t) {
          if (t0 === null) t0 = t;
          var k = Math.min(1, (t - t0) / 1100), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
          el.textContent = v;
          if (k < 1) requestAnimationFrame(tick); else el.textContent = to;
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.6 });
    cnt.forEach(function (c) { co.observe(c); });
  }

  /* panneau métier (sous la démo du hero) */
  var MET0 = {"bowl":{"t":"Une caisse simple pour les parties, les chaussures et le bar de votre bowling","li":["Catégories d’articles personnalisables","Remises et codes promo","Cartes cadeaux et carnets de parties"],"h":"metiers/bowling.html","i":"img/pos-bowling-800.webp"},"laser":{"t":"Le logiciel de caisse et de réservation pour votre laser game","li":["Capacité par créneau respectée","Réservations du jour dans une seule liste","Groupes et événements visibles sur la ligne de temps"],"h":"metiers/laser-game.html","i":"img/pos-laser-game-800.webp"},"tramp":{"t":"Le logiciel de caisse et de réservation pensé pour les trampoline parks","li":["Capacité de votre parc respectée automatiquement","Vue Timeline ou Dalles, jour par jour","Événements et anniversaires sur la même ligne de temps"],"h":"metiers/trampoline-park.html","i":"img/pos-trampoline-park-800.webp"},"kart":{"t":"Le logiciel de caisse et de réservation pour votre karting","li":["Capacité de chaque départ respectée","Réservations du comptoir et du site au même endroit","Bracelet de couleur selon l’horaire"],"h":"metiers/karting.html","i":"img/pos-karting-800.webp"},"escape":{"t":"Le logiciel de réservation et de caisse pour votre escape game","li":["Acompte en pourcentage ou par participant","Demandes réunies dans l’onglet « En ligne »","Commission Lago de 2 % sur les paiements en ligne, en plus des frais Stripe"],"h":"metiers/escape-game.html","i":"img/pos-escape-game-800.webp"},"climb":{"t":"Le logiciel de caisse pour votre salle d’escalade","li":["Carnet créé à la vente du produit lié","Séances restantes visibles","Entrée enregistrée en un scan"],"h":"metiers/salle-d-escalade.html","i":"img/pos-salle-d-escalade-800.webp"},"indoor":{"t":"Le logiciel pour votre parc de loisirs indoor et vos anniversaires","li":["Capacité de votre parc respectée","Arrivées du quart d’heure","Vue Timeline ou Dalles"],"h":"metiers/parc-indoor.html","i":"img/pos-parc-indoor-800.webp"},"accro":{"t":"Le logiciel de caisse et de réservation pour votre parc accrobranche","li":["Départs toutes les 15 minutes","Groupes et événements sur la même ligne de temps","Réservation et paiement en ligne"],"h":"metiers/accrobranche.html","i":"img/pos-accrobranche-800.webp"},"hair":{"t":"Le logiciel de caisse coiffure qui fait revenir vos clientes","li":["Paliers de récompense personnalisables","E-mail automatique au passage d’un palier","Classement de vos meilleures clientes"],"h":"metiers/coiffeur.html","i":"img/pos-coiffeur-800.webp"},"beauty":{"t":"Le logiciel de caisse institut de beauté qui fidélise vos clientes","li":["Carnets de séances","Cartes cadeaux","Codes promo avec dates et conditions"],"h":"metiers/institut-de-beaute.html","i":"img/pos-institut-de-beaute-800.webp"},"resto":{"t":"Une caisse rapide et conforme pour votre restaurant ou votre café","li":["Addition ouverte par table, changement de table en un geste","Vente à emporter au comptoir, avec le prénom du client","Compteur de couverts et d’additions en cours"],"h":"metiers/restaurant.html","i":"img/pos-restaurant-800.webp"},"shop":{"t":"Le logiciel de caisse simple et conforme pour votre boutique","li":["Aujourd’hui, 7 jours, 30 jours, mois ou année","Ventes par catégorie","Produits les plus vendus"],"h":"metiers/boutique.html","i":"img/illustration-boutique-800.webp"}};
  var MET = ('met' in I) ? I.met : MET0;
  var mp = $('#metpanel');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function metHTML(m, label) {
    var h = '<div class="mp-t"><h3>' + esc(m.t) + '</h3><ul>';
    m.li.forEach(function (x) { h += '<li>' + esc(x) + '</li>'; });
    h += '</ul><a class="more" href="' + m.h + '">' + esc(LS('metmore', 'Voir la page métier')) + '</a></div>';
    h += '<div class="mp-i"><img src="' + m.i + '" width="800" height="450" alt="" loading="lazy" decoding="async"></div>';
    return h;
  }
  if (mp) {
    document.addEventListener('click', function (e) {
      var c = e.target.closest && e.target.closest('.acsel .ac');
      if (!c) return;
      var m = MET[c.dataset.act]; if (!m) return;
      mp.innerHTML = metHTML(m, c.textContent.trim());
      mp.hidden = false; mp.classList.remove('in'); void mp.offsetWidth; mp.classList.add('in');
    });
  }

  /* lecteur de la caisse */
  var pl = $('[data-player]');
  if (pl) {
    var tabs = $$('.pl-tabs [role=tab]', pl), img = $('.pl-img', pl), zoom = $('.pl-zoom', pl), cap = $('.pl-cap', pl),
        dots = $('.pl-dots', pl), playB = $('.pl-play', pl), win = $('.pl-win', pl), swiped = false, t = 0, f = 0, playing = false, tour = true, timer = null, vis = false, seen = {};
    var frames = tabs.map(function (b) { try { return JSON.parse(b.dataset.frames); } catch (x) { return []; } });
    var src = function (n) { return '/img/seq/' + n + '.webp'; };
    function preload(i, j) { var n = frames[i] && frames[i][j]; if (n && !seen[n[0]]) { seen[n[0]] = 1; var im = new Image(); im.src = src(n[0]); } }
    function drawDots() {
      dots.innerHTML = frames[t].map(function (_, i) { return '<i' + (i === f ? ' class="on"' : '') + '></i>'; }).join('');
      dots.removeAttribute('aria-hidden'); dots.setAttribute('role', 'img');
      dots.setAttribute('aria-label', LS('step', 'Geste {t} sur {n}, image {f} sur {m}').replace('{t}', t + 1).replace('{n}', tabs.length).replace('{f}', f + 1).replace('{m}', frames[t].length));
    }
    function show(nt, nf, instant) {
      t = nt; f = nf;
      var fr = frames[t][f];
      tabs.forEach(function (b, i) { var on = i === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
      $('#pl-stage').setAttribute('aria-labelledby', tabs[t].id);
      var go = function () { img.src = src(fr[0]); img.alt = fr[1]; zoom.href = src(fr[0]); img.classList.remove('sw'); };
      cap.textContent = fr[1]; drawDots();
      if (instant || reduce || seen[fr[0]] === 2) { seen[fr[0]] = 2; go(); }
      else {
        var pre = new Image(); pre.onload = pre.onerror = function () { seen[fr[0]] = 2; img.classList.add('sw'); setTimeout(go, 120); };
        pre.src = src(fr[0]);
      }
      preload(t, f + 1); if (f > 0) preload(t, f - 1); if (f === frames[t].length - 1) preload((t + 1) % tabs.length, 0);
    }
    function next(auto) {
      if (f < frames[t].length - 1) show(t, f + 1);
      else if (auto && tour) show((t + 1) % tabs.length, 0);
      else show(t, 0);
    }
    function prev() { if (f > 0) show(t, f - 1); else { var pt = (t + tabs.length - 1) % tabs.length; show(pt, frames[pt].length - 1); } }
    /* image précédente / suivante à la main : on passe d'un geste au suivant, et la lecture automatique se met en pause */
    function manual(d) { setPlay(false); if (d > 0) { if (f < frames[t].length - 1) show(t, f + 1); else show((t + 1) % tabs.length, 0); } else prev(); }
    function stopT() { clearInterval(timer); timer = null; }
    function startT() { stopT(); if (playing && vis) timer = setInterval(function () { next(true); }, 2900); }
    function setPlay(on) {
      playing = on; playB.setAttribute('aria-pressed', on ? 'true' : 'false'); cap.setAttribute('aria-live', on ? 'off' : 'polite');
      playB.setAttribute('aria-label', on ? LS('pause', 'Mettre en pause') : LS('play', 'Lire la démonstration'));
      playB.innerHTML = on ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>' : '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';
      startT();
    }
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { tour = false; show(i, 0); startT(); });
      b.addEventListener('keydown', function (e) {
        var k = e.key, j = -1;
        if (k === 'ArrowRight') j = (i + 1) % tabs.length; else if (k === 'ArrowLeft') j = (i + tabs.length - 1) % tabs.length;
        else if (k === 'Home') j = 0; else if (k === 'End') j = tabs.length - 1;
        if (j > -1) { e.preventDefault(); tour = false; show(j, 0); tabs[j].focus(); startT(); }
      });
    });
    pl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-do]'); if (!b) return;
      if (b.dataset.do === 'next') manual(1);
      else if (b.dataset.do === 'prev') manual(-1);
      else { tour = true; setPlay(!playing); }
    });
    /* clavier : flèches gauche / droite sur l'image ou les boutons (les onglets gardent les leurs) */
    pl.addEventListener('keydown', function (e) {
      if (e.target.closest('[role=tab]') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); manual(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); manual(-1); }
    });
    /* tactile : glisser l'image vers la gauche / la droite (le défilement vertical de la page reste libre) */
    var sx = null, sy = 0;
    win.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') return; sx = e.clientX; sy = e.clientY; });
    win.addEventListener('pointercancel', function () { sx = null; });
    win.addEventListener('pointerup', function (e) {
      if (sx === null) return; var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > 1.6 * Math.abs(dy)) { swiped = true; setTimeout(function () { swiped = false; }, 400); manual(dx < 0 ? 1 : -1); }
    });
    win.addEventListener('click', function (e) {
      if (swiped) { e.preventDefault(); e.stopPropagation(); return; }
      /* capture agrandie : sur téléphone, on la voit à taille lisible et on la fait glisser */
      if (e.target.closest('.pl-zoom')) setTimeout(function () { var lb = document.querySelector('dialog.lb'); if (lb) lb.classList.add('lb-pan'); }, 0);
    }, true);
    /* la légende garde la même hauteur d'une image à l'autre : les boutons ne bougent pas sous le doigt */
    function fitCap() {
      var m = cap.cloneNode(false); m.removeAttribute('role'); m.removeAttribute('aria-live');
      m.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;min-height:0;flex:none;width:' + cap.offsetWidth + 'px';
      cap.parentNode.appendChild(m); var h = 0;
      frames.forEach(function (g) { g.forEach(function (fr) { m.textContent = fr[1]; h = Math.max(h, m.offsetHeight); }); });
      cap.parentNode.removeChild(m); if (h) cap.style.minHeight = h + 'px';
    }
    var fitT; window.addEventListener('resize', function () { clearTimeout(fitT); fitT = setTimeout(fitCap, 150); });
    fitCap(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitCap);
    drawDots();
    setPlay(false);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        vis = en[0].isIntersecting; if (vis) preload(0, 1);
        if (vis && !reduce && !pl.dataset.started) { pl.dataset.started = '1'; setPlay(true); } else startT();
      }, { threshold: 0.35 }).observe(pl);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stopT(); else startT(); });
  }

  /* configurateur de coût + simulateur d'économies (textes : français par défaut, ou #rf-i18n) */
  var host = $('[data-calc]');
  if (host) {
    var C = {
      title: 'Composez votre offre', intro: 'Le logiciel est gratuit. Cochez seulement les options utiles : prix hors taxes, par établissement, sans engagement.',
      once: '{p} une fois', month: '{p} / mois',
      online: 'Paiements en ligne par mois', onlineHint: 'Utilisé seulement avec l’option « Réservation en ligne » (commission de 2 %).',
      outTitle: 'Votre coût réel', ht: 'HT / mois', rSoft: 'Logiciel et caisse', rOpts: 'Options', rComm: 'Commission Lago (2 %)', rSetup: 'Mise en route (une fois)', rYear: 'Sur 12 mois', rYearOnce: 'Sur 12 mois, mise en route comprise',
      warnT: 'Estimation indicative.', warn: 'Elle dépend des options cochées, du volume de paiements en ligne saisi ({p}) et des frais Stripe de votre propre contrat, qui ne sont pas inclus.',
      note: 'Hors TVA et hors frais Stripe, fixés par votre contrat Stripe. La commission de 2 % ne concerne que les paiements en ligne ; aucune commission sur la caisse. Le terminal de paiement reste le vôtre.',
      simTitle: 'Combien économisez-vous ?', simIntro: 'Saisissez ce que vous payez aujourd’hui, par mois et hors taxes. Rien n’est enregistré ni envoyé.',
      fAbo: 'Abonnement logiciel actuel', fMat: 'Location ou maintenance du matériel de caisse', fMod: 'Modules payants (réservation, équipe, fidélité…)', fRate: 'Commission actuelle sur les paiements en ligne', uMonth: '€ / mois',
      resTitle: 'Économie estimée', fill: 'Renseignez vos dépenses actuelles pour comparer.', today: 'Aujourd’hui', withLago: 'Avec Lago',
      note2: 'Estimation indicative : elle dépend uniquement des montants que vous saisissez et des tarifs publics de Lago. Les paiements en ligne utilisent le volume saisi plus haut. Les frais Stripe ne sont pas inclus côté Lago : saisissez votre commission actuelle hors frais bancaires pour comparer à périmètre égal.',
      na: 'sans objet', perYear: '{p} / an', perMonth: '{p} / mois', sub: 'soit {p} par mois', subSetup: ', mise en route comprise', neg: 'Avec ces options, Lago coûte plus cher que votre situation actuelle : retirez des options ou vérifiez vos chiffres.',
      mods: {
        resa: ['Réservation en ligne', 'Vos clients réservent et paient avec Stripe, à toute heure.'],
        equipe: ['Équipe', 'Planning du jour, échanges de créneaux, congés, feuille d’heures.'],
        fid: ['Fidélité, mailing et carte wallet', 'Points, e-mails aux clients abonnés, Apple Wallet et Google Wallet.'],
        tv: ['Cast : écran TV client', 'Prochains départs et attente, à vos couleurs.'],
        qr: ['Check-in par QR code', 'Vos clients s’enregistrent à l’arrivée.'],
        gift: ['Cartes cadeaux', 'Vente et paiement en caisse.'],
        promo: ['Codes promo', 'Dates et conditions, à appliquer en caisse.'],
        setup: ['Mise en route assistée', 'Import des articles, paramétrage, formation. Une seule fois.']
      }
    };
    if (I.calc) for (var kk in I.calc) if (Object.prototype.hasOwnProperty.call(I.calc, kk)) C[kk] = I.calc[kk];
    var fill = function (t, p) { return t.replace('{p}', p); };
    var MODS = [
      { id: 'resa', p: 9.99, on: true }, { id: 'equipe', p: 7.99, on: true }, { id: 'fid', p: 8.99 }, { id: 'tv', p: 11.99 },
      { id: 'qr', p: 3.99 }, { id: 'gift', p: 2.99 }, { id: 'promo', p: 1.99 }, { id: 'setup', once: 149 }
    ];
    var ck = '<svg viewBox="0 0 24 24" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    var h = '<div class="cx"><h3>' + C.title + '</h3><p>' + C.intro + '</p><ul class="mods">';
    MODS.forEach(function (m) {
      var tx = C.mods[m.id];
      h += '<li><label><input type="checkbox" data-m="' + m.id + '"' + (m.on ? ' checked' : '') + '><span class="ck">' + ck + '</span><span class="mn">' + tx[0] + '<small>' + tx[1] + '</small></span><span class="mp">' + (m.once ? fill(C.once, eur(m.once)) : fill(C.month, eur(m.p))) + '</span></label></li>';
    });
    h += '</ul><label class="fld" for="cv-online">' + C.online + ' <small>' + C.onlineHint + '</small><span class="in"><input id="cv-online" type="number" min="0" step="100" inputmode="decimal" value="2000"><span class="u">€</span></span></label></div>';
    h += '<aside class="cx-out" aria-live="polite"><h3>' + C.outTitle + '</h3><div class="cx-big"><span data-o="month">0</span><small>' + C.ht + '</small></div><p class="cx-warn" role="note"><b>' + C.warnT + '</b> <span data-o="warn"></span></p><ul class="cx-rows"><li><span>' + C.rSoft + '</span><b>' + eur(0) + '</b></li><li><span>' + C.rOpts + '</span><b data-o="opts"></b></li><li><span>' + C.rComm + '</span><b data-o="comm"></b></li><li><span>' + C.rSetup + '</span><b data-o="setup"></b></li><li><span data-o="yl">' + C.rYear + '</span><b data-o="year"></b></li></ul><p class="cx-note">' + C.note + '</p></aside>';
    h += '<details class="simd" open><summary><span>' + C.simTitle + '</span><small>' + C.simIntro + '</small></summary><div class="sim"><div class="cx"><h3>' + C.simTitle + '</h3><p>' + C.simIntro + '</p>';
    [['s-abo', C.fAbo, C.uMonth], ['s-mat', C.fMat, C.uMonth], ['s-mod', C.fMod, C.uMonth], ['s-rate', C.fRate, '%']].forEach(function (x) {
      h += '<label class="fld" for="' + x[0] + '">' + x[1] + '<span class="in"><input id="' + x[0] + '" type="number" min="0" step="' + (x[0] === 's-rate' ? '0.1' : '1') + '" inputmode="decimal" placeholder="0"><span class="u">' + x[2] + '</span></span></label>';
    });
    h += '</div><div class="sim-res" aria-live="polite"><h3>' + C.resTitle + '</h3><div class="gain" data-o="gain">—</div><p data-o="gainsub" class="muted">' + C.fill + '</p><div class="cmp2"><div><span>' + C.today + '</span><b data-o="cur">—</b></div><div><span>' + C.withLago + '</span><b data-o="lago">—</b></div></div><p class="cx-note" style="color:var(--muted)">' + C.note2 + '</p></div></div></details>';
    host.innerHTML = h;
    var sd = $('.simd', host); if (sd && window.matchMedia && matchMedia('(max-width:760px)').matches) sd.removeAttribute('open');
    var o = function (k) { return $('[data-o="' + k + '"]', host); };
    var num = function (id) { var v = parseFloat($('#' + id, host).value); return isFinite(v) && v > 0 ? v : 0; };
    var calc = function () {
      var on = {}; $$('input[data-m]', host).forEach(function (i) { on[i.dataset.m] = i.checked; });
      var opts = 0, once = 0;
      MODS.forEach(function (m) { if (on[m.id]) { if (m.once) once += m.once; else opts += m.p; } });
      var vol = num('cv-online'), comm = on.resa ? vol * 0.02 : 0, month = opts + comm;
      o('month').textContent = eur(month); o('opts').textContent = eur(opts); o('comm').textContent = on.resa ? eur(comm) : C.na;
      o('setup').textContent = once ? eur(once) : '—'; o('year').textContent = eur(month * 12 + once); o('yl').textContent = once ? C.rYearOnce : C.rYear;
      o('warn').textContent = on.resa ? fill(C.warn, eur(vol)) : fill(C.warn, eur(0)).replace(/\s*\(.*?\)/, '');
      var cur = num('s-abo') + num('s-mat') + num('s-mod') + vol * num('s-rate') / 100, any = num('s-abo') + num('s-mat') + num('s-mod') + num('s-rate') > 0;
      if (!any) { o('gain').textContent = '—'; o('gain').classList.remove('neg'); o('gainsub').textContent = C.fill; o('cur').textContent = '—'; o('lago').textContent = '—'; return; }
      var d = cur - month, y = d * 12 - once;
      o('cur').textContent = fill(C.perMonth, eur(cur)); o('lago').textContent = fill(C.perMonth, eur(month));
      o('gain').classList.toggle('neg', y < 0);
      if (y >= 0) { o('gain').textContent = fill(C.perYear, eur(y)); o('gainsub').textContent = fill(C.sub, eur(d)) + (once ? C.subSetup : '') + '.'; }
      else { o('gain').textContent = '– ' + fill(C.perYear, eur(-y)); o('gainsub').textContent = C.neg; }
    };
    host.addEventListener('input', calc); host.addEventListener('change', calc); calc();
  }
})();

/* Refonte 2026 : interactions de l'accueil et des tarifs. Aucune donnée n'est envoyée. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var eur = function (v) { return v.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' }); };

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
  var MET = {"bowl":{"t":"Une caisse simple pour les parties, les chaussures et le bar de votre bowling","li":["Catégories d’articles personnalisables","Remises et codes promo","Cartes cadeaux et carnets de parties"],"h":"metiers/bowling.html","i":"img/pos-bowling-800.webp"},"laser":{"t":"Le logiciel de caisse et de réservation pour votre laser game","li":["Capacité par créneau respectée","Réservations du jour dans une seule liste","Groupes et événements visibles sur la ligne de temps"],"h":"metiers/laser-game.html","i":"img/pos-laser-game-800.webp"},"tramp":{"t":"Le logiciel de caisse et de réservation pensé pour les trampoline parks","li":["Capacité de votre parc respectée automatiquement","Vue Timeline ou Dalles, jour par jour","Événements et anniversaires sur la même ligne de temps"],"h":"metiers/trampoline-park.html","i":"img/pos-trampoline-park-800.webp"},"kart":{"t":"Le logiciel de caisse et de réservation pour votre karting","li":["Capacité de chaque départ respectée","Réservations du comptoir et du site au même endroit","Bracelet de couleur selon l’horaire"],"h":"metiers/karting.html","i":"img/pos-karting-800.webp"},"escape":{"t":"Le logiciel de réservation et de caisse pour votre escape game","li":["Acompte en pourcentage ou par participant","Demandes réunies dans l’onglet « En ligne »","Commission Lago de 2 % sur les paiements en ligne, en plus des frais Stripe"],"h":"metiers/escape-game.html","i":"img/pos-escape-game-800.webp"},"climb":{"t":"Le logiciel de caisse pour votre salle d’escalade","li":["Carnet créé à la vente du produit lié","Séances restantes visibles","Entrée enregistrée en un scan"],"h":"metiers/salle-d-escalade.html","i":"img/pos-salle-d-escalade-800.webp"},"indoor":{"t":"Le logiciel pour votre parc de loisirs indoor et vos anniversaires","li":["Capacité de votre parc respectée","Arrivées du quart d’heure","Vue Timeline ou Dalles"],"h":"metiers/parc-indoor.html","i":"img/pos-parc-indoor-800.webp"},"accro":{"t":"Le logiciel de caisse et de réservation pour votre parc accrobranche","li":["Départs toutes les 15 minutes","Groupes et événements sur la même ligne de temps","Réservation et paiement en ligne"],"h":"metiers/accrobranche.html","i":"img/pos-accrobranche-800.webp"},"hair":{"t":"Le logiciel de caisse coiffure qui fait revenir vos clientes","li":["Paliers de récompense personnalisables","E-mail automatique au passage d’un palier","Classement de vos meilleures clientes"],"h":"metiers/coiffeur.html","i":"img/pos-coiffeur-800.webp"},"beauty":{"t":"Le logiciel de caisse institut de beauté qui fidélise vos clientes","li":["Carnets de séances","Cartes cadeaux","Codes promo avec dates et conditions"],"h":"metiers/institut-de-beaute.html","i":"img/pos-institut-de-beaute-800.webp"},"resto":{"t":"Une caisse rapide et conforme pour votre restaurant ou votre café","li":["Addition ouverte par table, changement de table en un geste","Vente à emporter au comptoir, avec le prénom du client","Compteur de couverts et d’additions en cours"],"h":"metiers/restaurant.html","i":"img/pos-restaurant-800.webp"},"shop":{"t":"Le logiciel de caisse simple et conforme pour votre boutique","li":["Aujourd’hui, 7 jours, 30 jours, mois ou année","Ventes par catégorie","Produits les plus vendus"],"h":"metiers/boutique.html","i":"img/illustration-boutique-800.webp"}};
  var mp = $('#metpanel');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function metHTML(m, label) {
    var h = '<div class="mp-t"><h3>' + esc(m.t) + '</h3><ul>';
    m.li.forEach(function (x) { h += '<li>' + esc(x) + '</li>'; });
    h += '</ul><a class="more" href="' + m.h + '">Voir la page métier</a></div>';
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
        dots = $('.pl-dots', pl), playB = $('.pl-play', pl), t = 0, f = 0, playing = false, tour = true, timer = null, vis = false, seen = {};
    var frames = tabs.map(function (b) { try { return JSON.parse(b.dataset.frames); } catch (x) { return []; } });
    var src = function (n) { return 'img/seq/' + n + '.webp'; };
    function preload(i, j) { var n = frames[i] && frames[i][j]; if (n && !seen[n[0]]) { seen[n[0]] = 1; var im = new Image(); im.src = src(n[0]); } }
    function drawDots() {
      dots.innerHTML = frames[t].map(function (_, i) { return '<i' + (i === f ? ' class="on"' : '') + '></i>'; }).join('');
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
      preload(t, f + 1); if (f === frames[t].length - 1) preload((t + 1) % tabs.length, 0);
    }
    function next(auto) {
      if (f < frames[t].length - 1) show(t, f + 1);
      else if (auto && tour) show((t + 1) % tabs.length, 0);
      else show(t, 0);
    }
    function prev() { if (f > 0) show(t, f - 1); else show(t, frames[t].length - 1); }
    function stopT() { clearInterval(timer); timer = null; }
    function startT() { stopT(); if (playing && vis) timer = setInterval(function () { next(true); }, 2900); }
    function setPlay(on) {
      playing = on; playB.setAttribute('aria-pressed', on ? 'true' : 'false');
      playB.setAttribute('aria-label', on ? 'Mettre en pause' : 'Lire la démonstration');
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
      tour = false;
      if (b.dataset.do === 'next') { next(false); startT(); }
      else if (b.dataset.do === 'prev') { prev(); startT(); }
      else setPlay(!playing);
    });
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

  /* configurateur de coût + simulateur d'économies */
  var host = $('[data-calc]');
  if (host) {
    var MODS = [
      { id: 'resa', n: 'Réservation en ligne', d: 'Vos clients réservent et paient avec Stripe, à toute heure.', p: 9.99, on: true },
      { id: 'equipe', n: 'Équipe', d: 'Planning du jour, échanges de créneaux, congés, feuille d’heures.', p: 7.99, on: true },
      { id: 'fid', n: 'Fidélité, mailing et carte wallet', d: 'Points, e-mails aux clients abonnés, Apple Wallet et Google Wallet.', p: 8.99 },
      { id: 'tv', n: 'Cast : écran TV client', d: 'Prochains départs et attente, à vos couleurs.', p: 11.99 },
      { id: 'qr', n: 'Check-in par QR code', d: 'Vos clients s’enregistrent à l’arrivée.', p: 3.99 },
      { id: 'gift', n: 'Cartes cadeaux', d: 'Vente et paiement en caisse.', p: 2.99 },
      { id: 'promo', n: 'Codes promo', d: 'Dates et conditions, à appliquer en caisse.', p: 1.99 },
      { id: 'setup', n: 'Mise en route assistée', d: 'Import des articles, paramétrage, formation. Une seule fois.', once: 149 }
    ];
    var ck = '<svg viewBox="0 0 24 24" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    var h = '<div class="cx"><h3>Composez votre offre</h3><p>Le logiciel est gratuit. Cochez seulement les options utiles : prix hors taxes, par établissement, sans engagement.</p><ul class="mods">';
    MODS.forEach(function (m) {
      h += '<li><label><input type="checkbox" data-m="' + m.id + '"' + (m.on ? ' checked' : '') + '><span class="ck">' + ck + '</span><span class="mn">' + m.n + '<small>' + m.d + '</small></span><span class="mp">' + (m.once ? eur(m.once) + ' une fois' : eur(m.p) + ' / mois') + '</span></label></li>';
    });
    h += '</ul><label class="fld" for="cv-online">Paiements en ligne par mois <small>Utilisé seulement avec l’option « Réservation en ligne » (commission de 2 %).</small><span class="in"><input id="cv-online" type="number" min="0" step="100" inputmode="decimal" value="2000"><span class="u">€</span></span></label></div>';
    h += '<aside class="cx-out" aria-live="polite"><h3>Votre coût réel</h3><div class="cx-big"><span data-o="month">0</span><small>HT / mois</small></div><ul class="cx-rows"><li><span>Logiciel et caisse</span><b>0,00 €</b></li><li><span>Options</span><b data-o="opts"></b></li><li><span>Commission Lago (2 %)</span><b data-o="comm"></b></li><li><span>Mise en route (une fois)</span><b data-o="setup"></b></li><li><span>Sur 12 mois</span><b data-o="year"></b></li></ul><p class="cx-note">Hors TVA et hors frais Stripe, fixés par votre contrat Stripe. La commission de 2 % ne concerne que les paiements en ligne ; aucune commission sur la caisse. Le terminal de paiement reste le vôtre.</p></aside>';
    h += '<div class="sim"><div class="cx"><h3>Combien économisez-vous ?</h3><p>Saisissez ce que vous payez aujourd’hui, par mois et hors taxes. Rien n’est enregistré ni envoyé.</p>';
    [['s-abo', 'Abonnement logiciel actuel', '€ / mois'], ['s-mat', 'Location ou maintenance du matériel de caisse', '€ / mois'], ['s-mod', 'Modules payants (réservation, équipe, fidélité…)', '€ / mois'], ['s-rate', 'Commission actuelle sur les paiements en ligne', '%']].forEach(function (x) {
      h += '<label class="fld" for="' + x[0] + '">' + x[1] + '<span class="in"><input id="' + x[0] + '" type="number" min="0" step="' + (x[0] === 's-rate' ? '0.1' : '1') + '" inputmode="decimal" placeholder="0"><span class="u">' + x[2] + '</span></span></label>';
    });
    h += '</div><div class="sim-res" aria-live="polite"><h3>Économie estimée</h3><div class="gain" data-o="gain">—</div><p data-o="gainsub" class="muted">Renseignez vos dépenses actuelles pour comparer.</p><div class="cmp2"><div><span>Aujourd’hui</span><b data-o="cur">—</b></div><div><span>Avec Lago</span><b data-o="lago">—</b></div></div><p class="cx-note" style="color:var(--muted)">Estimation indicative à partir de vos chiffres et des tarifs publics de Lago. Les paiements en ligne utilisent le volume saisi plus haut.</p></div></div>';
    host.innerHTML = h;
    var o = function (k) { return $('[data-o="' + k + '"]', host); };
    var num = function (id) { var v = parseFloat($('#' + id, host).value); return isFinite(v) && v > 0 ? v : 0; };
    var calc = function () {
      var on = {}; $$('input[data-m]', host).forEach(function (i) { on[i.dataset.m] = i.checked; });
      var opts = 0, once = 0;
      MODS.forEach(function (m) { if (on[m.id]) { if (m.once) once += m.once; else opts += m.p; } });
      var vol = num('cv-online'), comm = on.resa ? vol * 0.02 : 0, month = opts + comm;
      o('month').textContent = eur(month); o('opts').textContent = eur(opts); o('comm').textContent = on.resa ? eur(comm) : 'sans objet';
      o('setup').textContent = once ? eur(once) : '—'; o('year').textContent = eur(month * 12 + once);
      var cur = num('s-abo') + num('s-mat') + num('s-mod') + vol * num('s-rate') / 100, any = num('s-abo') + num('s-mat') + num('s-mod') + num('s-rate') > 0;
      if (!any) { o('gain').textContent = '—'; o('gain').classList.remove('neg'); o('gainsub').textContent = 'Renseignez vos dépenses actuelles pour comparer.'; o('cur').textContent = '—'; o('lago').textContent = '—'; return; }
      var d = cur - month, y = d * 12 - once;
      o('cur').textContent = eur(cur) + ' / mois'; o('lago').textContent = eur(month) + ' / mois';
      o('gain').classList.toggle('neg', y < 0);
      if (y >= 0) { o('gain').textContent = eur(y) + ' / an'; o('gainsub').textContent = 'soit ' + eur(d) + ' par mois' + (once ? ', mise en route comprise' : '') + '.'; }
      else { o('gain').textContent = '– ' + eur(-y) + ' / an'; o('gainsub').textContent = 'Avec ces options, Lago coûte plus cher que votre situation actuelle : retirez des options ou vérifiez vos chiffres.'; }
    };
    host.addEventListener('input', calc); host.addEventListener('change', calc); calc();
  }
})();

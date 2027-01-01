  try{ history.scrollRestoration = 'manual'; }catch(err){}
  // ===== עזרים לתאריכים =====
  var NEW_DAYS = 14;                                   // כמה ימים תוכן נחשב "חדש"
  var DOT_DAYS = 7;                                    // למבקר חדש: נקודה רק על עמודים שעודכנו בשבוע האחרון
  function fmt(iso){ var p = iso.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
  function daysAgo(iso){ return (Date.now() - new Date(iso + 'T00:00:00').getTime()) / 86400000; }
  function store(key, val){
    try{
      if(val === undefined) return JSON.parse(localStorage.getItem(key) || 'null');
      localStorage.setItem(key, JSON.stringify(val));
    }catch(err){ return null; }
  }
  var pages = Array.prototype.slice.call(document.querySelectorAll('.page'));

  // ===== משרות פתוחות: נבנות מהרשימה ul#jobsData. חייב לרוץ לפני show(), כדי שקישור ישיר למשרה יעבוד =====
  (function(){
    var data = document.getElementById('jobsData'), list = document.getElementById('jobsList');
    if(!data || !list) return;
    // key = שם ה-data ברשימה. סדר הערכים כאן הוא הסדר בחלון הסינון. יחידות נאספות מהמשרות עצמן
    var GROUPS = [
      {key:'pop',   label:'אוכלוסייה',          opts:['קצינים','נגדים','אע״צים']},
      {key:'keva',  label:'סוג קבע',            opts:['ראשוני','מובהק']},
      {key:'rank',  label:'דרגה',               opts:['סגן–סרן','רס״ן','סא״ל','רס״ל','רס״ר','רס״מ','רס״ב']},
      {key:'when',  label:'מועד איוש',          opts:['מיידי','חורף 2027','קיץ 2027']},
      {key:'unit',  label:'בסיס / יחידה',       opts:null},
      {key:'base',  label:'סוג בסיס',           opts:['פתוח','סגור']},
      {key:'level', label:'רמת פעילות',         opts:['א׳ פלוס','א׳','ב׳','ג׳','ד׳']},
      {key:'ramad', label:'רמ״ד רלוונטי לפנייה', opts:['סגל טכנולוגי ותומכ״ל','סגל מבצעי','נגדים','אע״צים']}
    ];
    var MAIL = 'segelnavy@gmail.com';
    var IC = {
      chev:'<path d="M6 9l6 6 6-6"/>', x:'<path d="M7 7l10 10M17 7L7 17"/>',
      mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
      share:'<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.3M8.3 13.2l7.4 4.3"/>'
    };
    function el(tag, cls, txt){ var x = document.createElement(tag); if(cls) x.className = cls; if(txt != null) x.textContent = txt; return x; }
    function icon(n){ var t = document.createElement('span'); t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + '</svg>'; return t.firstChild; }
    function split(v){ return (v || '').split(',').map(function(x){ return x.trim(); }).filter(Boolean); }

    var jobs = Array.prototype.slice.call(data.children).map(function(li){
      var j = {id:li.dataset.id, title:li.querySelector('strong').textContent, req:li.querySelectorAll('ul li')};
      GROUPS.forEach(function(g){ j[g.key] = split(li.dataset[g.key]); });
      j.el = build(j);
      list.appendChild(j.el);
      return j;
    });

    function build(j){
      var d = el('details', 'jb'), s = el('summary'), h = el('div', 'jb-h'), t = el('div'), c = el('span', 'chev');
      d.id = j.id;
      function txt(k){ return j[k].join(', '); }
      function pair(a, b){ return [txt(a), txt(b)].filter(Boolean).join(' · '); }   // שדה ריק (למשל דרגה אצל אע״צים) לא משאיר נקודה מיותרת
      t.appendChild(el('h3', '', j.title));
      t.appendChild(el('p', 'jb-unit', txt('unit')));
      t.appendChild(el('p', 'jb-mini', pair('unit', 'when')));
      t.appendChild(el('p', 'jb-mini', pair('pop', 'rank')));
      c.appendChild(icon('chev')); h.appendChild(t); h.appendChild(c); s.appendChild(h);
      var dl = el('dl', 'jb-facts');
      [['מועד איוש', txt('when')], ['מיועד ל', pair('pop', 'keva')], ['דרגה', txt('rank')],
       ['סוג בסיס', txt('base')], ['רמת פעילות', txt('level')], ['רמ״ד רלוונטי לפנייה', txt('ramad')]].forEach(function(f){
        if(!f[1]) return;
        var box = el('div'); box.appendChild(el('dt', '', f[0])); box.appendChild(el('dd', '', f[1])); dl.appendChild(box);
      });
      s.appendChild(dl); d.appendChild(s);
      var m = el('div', 'jb-more');
      if(j.req.length){
        var ul = el('ul');
        j.req.forEach(function(r){ ul.appendChild(el('li', '', r.textContent)); });
        m.appendChild(el('h4', '', 'דרישות סף')); m.appendChild(ul);
      }
      m.appendChild(el('p', 'jb-warn', 'נא לשלוח הודעות ללא פרטים מסווגים'));
      var act = el('div', 'jb-act'), a = el('a'), b = el('button');
      a.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('משרה: ' + j.title + ' – לידי רמ״ד ' + txt('ramad'));
      a.appendChild(icon('mail')); a.appendChild(document.createTextNode('פנייה במייל'));
      b.type = 'button'; b.dataset.share = j.id; b.dataset.title = 'משרה פתוחה: ' + j.title;   // הלחיצה מטופלת בקוד השיתוף הכללי
      b.appendChild(icon('share')); b.appendChild(document.createTextNode('שיתוף'));
      act.appendChild(a); act.appendChild(b); m.appendChild(act); d.appendChild(m);
      return d;
    }

    var n = document.getElementById('jobsHomeCount');
    function many(k){ return k === 1 ? 'משרה אחת' : k + ' משרות'; }
    var real = data.querySelectorAll('li[data-id]:not([data-demo])').length;   // משרת הדגמה לא נספרת בדף הבית
    if(n){                                             // כרטיס דף הבית: מספר המשרות, ופירוט לפי אוכלוסייה ומועד
      n.textContent = real || 'בקרוב'; n.classList.toggle('soon', !real);
      if(real){ n.dataset.count = real; n.setAttribute('role', 'img'); n.setAttribute('aria-label', many(real)); }
      var splitBox = document.getElementById('jobsHomeSplit'), live = jobs.filter(function(j){ return !data.querySelector('li[data-demo][data-id="' + j.id + '"]'); });
      if(splitBox && real){
        var nco = live.filter(function(j){ return j.pop.indexOf('נגדים') > -1; }).length;
        var off = live.filter(function(j){ return j.pop.indexOf('קצינים') > -1; }).length;
        var civ = live.filter(function(j){ return j.pop.indexOf('אע״צים') > -1; }).length;
        var whens = live.reduce(function(a, j){ return a.concat(j.when.filter(function(w){ return a.indexOf(w) < 0; })); }, []);
        var parts = [];
        if(nco) parts.push([nco, 'לנגדים']);
        if(off) parts.push([off, 'לקצינים']);
        parts.push([civ, 'לאע״צים']);                  // מוצג תמיד, גם כשהמספר 0 (בקשת המשתמש)
        if(whens.length === 1) parts.push([whens[0], 'מועד איוש']);
        parts.forEach(function(x){ var s = el('span'); s.appendChild(el('b', '', x[0])); s.appendChild(document.createTextNode(x[1])); splitBox.appendChild(s); });
      }
    }
    document.getElementById('jobsNone').hidden = jobs.length > 0;
    if(!jobs.length) return;                             // אין משרות: בלי סינון ובלי בחירת תצוגה
    document.getElementById('jobsUi').hidden = false;

    // --- מעבר בין כרטיסיות לרשימה ---
    var views = document.querySelectorAll('#jobs [data-view]');
    views.forEach(function(b){
      b.addEventListener('click', function(){
        list.className = 'v-' + b.dataset.view;
        views.forEach(function(o){ o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      });
    });

    // --- סינון: בתוך קטגוריה מספיק ערך אחד, ובין קטגוריות כולן חייבות להתאים ---
    var sheet = document.getElementById('jobsSheet'), body = document.getElementById('jobsGroups'), openBtn = document.getElementById('jobsFilter');
    var showBtn = document.getElementById('jobsShow'), active = document.getElementById('jobsActive'), badge = openBtn.querySelector('b');
    var chips = [];
    GROUPS.forEach(function(g){
      var opts = g.opts || jobs.reduce(function(a, j){ return a.concat(j[g.key].filter(function(v){ return a.indexOf(v) < 0; })); }, []).sort();
      var f = el('fieldset', 'jb-grp'), box = el('div');
      f.appendChild(el('legend', '', g.label));
      opts.forEach(function(v){
        var b = el('button', 'jb-chip', v), c = {key:g.key, label:g.label, val:v, on:false, btn:b};
        b.type = 'button'; b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function(){ c.on = !c.on; apply(); });
        chips.push(c); box.appendChild(b);
      });
      f.appendChild(box); body.appendChild(f);
    });
    function apply(){
      var on = chips.filter(function(c){ return c.on; }), shown = 0;
      jobs.forEach(function(j){
        var ok = GROUPS.every(function(g){
          var sel = on.filter(function(c){ return c.key === g.key; });
          return !sel.length || sel.some(function(c){ return j[g.key].indexOf(c.val) > -1; });
        });
        j.el.hidden = !ok; if(ok) shown++;
      });
      chips.forEach(function(c){ c.btn.setAttribute('aria-pressed', c.on ? 'true' : 'false'); });
      active.textContent = '';
      on.forEach(function(c){
        var b = el('button', 'jb-chip', (c.key === 'level' ? 'רמה ' : c.key === 'base' ? 'בסיס ' : '') + c.val);
        b.type = 'button'; b.setAttribute('aria-label', 'הסרת סינון: ' + c.label + ' ' + c.val); b.appendChild(icon('x'));
        b.addEventListener('click', function(){ c.on = false; apply(); openBtn.focus({preventScroll:true}); });
        active.appendChild(b);
      });
      badge.hidden = !on.length; badge.textContent = on.length;
      document.getElementById('jobsCount').textContent = on.length ? 'מוצגות ' + shown + ' מתוך ' + many(jobs.length) : many(jobs.length);
      showBtn.textContent = shown ? 'הצגת ' + many(shown) : 'אין משרות מתאימות';
      document.getElementById('jobsNoMatch').hidden = shown > 0;
      list.hidden = !shown;
    }
    function toggle(open){
      sheet.classList.toggle('open', open); sheet.setAttribute('aria-hidden', open ? 'false' : 'true');
      openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.documentElement.classList.toggle('jb-lock', open);
      (open ? document.getElementById('jobsClose') : openBtn).focus({preventScroll:true});
    }
    openBtn.addEventListener('click', function(){ toggle(true); });
    showBtn.addEventListener('click', function(){ toggle(false); });
    document.getElementById('jobsClose').addEventListener('click', function(){ toggle(false); });
    document.getElementById('jobsClear').addEventListener('click', function(){ chips.forEach(function(c){ c.on = false; }); apply(); });
    sheet.addEventListener('click', function(e){ if(e.target === sheet) toggle(false); });
    document.addEventListener('keydown', function(e){
      if(!sheet.classList.contains('open')) return;
      if(e.key === 'Escape') toggle(false);
      if(e.key === 'Tab'){                               // המיקוד נשאר בתוך החלון
        var f = sheet.querySelectorAll('button'), first = f[0], last = f[f.length - 1];
        if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
        else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
      }
    });
    apply();
  })();

  // תאריך עדכון בכותרת של כל עמוד
  var updIcon = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  pages.forEach(function(p){
    var d = p.dataset.updated, box = p.querySelector('.page-head > div:last-child');
    if(!d || !box) return;
    var el = document.createElement('div');
    el.innerHTML = '<span class="pg-upd">' + updIcon + 'עודכן: ' + fmt(d) + '</span>';
    box.appendChild(el.firstChild);
  });

  // התאריך בכותרת האתר = העדכון האחרון מכל העמודים
  var latest = pages.map(function(p){ return p.dataset.updated || ''; }).sort().pop();
  var hdrUpd = document.querySelector('.updated');
  if(latest && hdrUpd) hdrUpd.innerHTML = '<i></i>עודכן: ' + fmt(latest);

  // תגית "חדש" נעלמת אוטומטית אחרי NEW_DAYS ימים
  document.querySelectorAll('[data-date]').forEach(function(it){
    if(daysAgo(it.dataset.date) > NEW_DAYS){ var t = it.querySelector('.tag.new'); if(t) t.remove(); }
  });

  // הודעה שנפתחה נחשבת נקראה: התגית "חדש" יורדת ונשמרת בדפדפן של המשתמש. עדכון תאריך ההודעה מחזיר את התגית
  (function(){
    var read = store('readMsgs') || {};
    document.querySelectorAll('details.msg').forEach(function(d){
      function markRead(){ var t = d.querySelector('.tag.new'); if(t) t.remove(); }
      if(read[d.id] === d.dataset.date) markRead();
      d.addEventListener('toggle', function(){
        if(!d.open) return;
        markRead();
        read = store('readMsgs') || {};
        read[d.id] = d.dataset.date;
        store('readMsgs', read);
      });
    });
  })();

  // ===== דף הבית: מספר הודעות והודעה מובילה =====
  (function(){
    var msgs = document.querySelectorAll('#news details.msg');
    var c = document.getElementById('newsCount');
    if(c) c.textContent = msgs.length === 1 ? 'הודעה אחת' : msgs.length + ' הודעות';
    if(msgs[0]){
      msgs[0].classList.add('lead');
    }
    // האייקון של כל אריח מופיע גם בגדול, כסימן מים
    document.querySelectorAll('a.tile, a.edu-tile').forEach(function(t){
      var wm = t.querySelector('svg').cloneNode(true); wm.setAttribute('class', 'wm'); wm.setAttribute('aria-hidden', 'true'); t.insertBefore(wm, t.firstChild);
    });
    document.querySelectorAll('a.tile').forEach(function(t){ var d = document.createElement('span'); d.className = 'dot'; d.setAttribute('aria-hidden','true'); t.appendChild(d); });
  })();

  // ===== נקודת "חדש" בתפריט =====
  function navUpdated(navId){                          // כולל עמודי משנה
    return pages.filter(function(p){ return p.id === navId || p.dataset.parent === navId; })
                .map(function(p){ return p.dataset.updated || ''; }).sort().pop() || '';
  }
  // ספירת כניסות לאתר (פעם אחת בכל פתיחה). מבקר שכבר נכנס לפני השינוי נספר ככניסה שנייה
  var visits = store('visits');
  try{
    if(!sessionStorage.getItem('visitCounted')){
      visits = (visits || (store('seenPages') ? 1 : 0)) + 1;
      store('visits', visits);
      sessionStorage.setItem('visitCounted', '1');
    }
  }catch(err){}
  visits = visits || 1;
  var seen = store('seenPages') || {};
  document.querySelectorAll('.drawer nav a').forEach(function(a){
    var dot = document.createElement('span'); dot.className = 'dot'; a.appendChild(dot);
  });
  function refreshDots(activeNav){
    document.querySelectorAll('.drawer nav a').forEach(function(a){
      var id = a.dataset.page, upd = navUpdated(id);
      var isNew = upd && (seen[id] ? upd > seen[id] : daysAgo(upd) <= DOT_DAYS);
      a.classList.toggle('has-new', !!isNew && id !== activeNav);
    });
    var anyNew = !!document.querySelector('.drawer nav a.has-new');
    document.querySelectorAll('a.tile, a.hj').forEach(function(t){
      var link = document.querySelector('.drawer nav a[data-page="' + t.dataset.goto + '"]');
      t.classList.toggle('has-new', !!(link && link.classList.contains('has-new')));
    });
    document.querySelectorAll('.menu-btn').forEach(function(mb){ mb.classList.toggle('has-new', anyNew); });
  }
  function markSeen(navId){
    seen[navId] = navUpdated(navId);
    store('seenPages', seen);
  }

  // ===== תמונת השער: אחת משש, באקראי, בכל כניסה לדף הבית =====
  var heroBg = document.querySelector('.hero-bg'), HERO_COUNT = 6, lastNav = null;
  function pickHero(){
    if(!heroBg) return;
    var prev = parseInt(heroBg.dataset.hero, 10) || 0, n;
    if(!prev){ n = 1; }  // פתיחת האתר: תמונת הצי תמיד ראשונה
    else { do { n = 1 + Math.floor(Math.random() * HERO_COUNT); } while(n === prev); }  // אחר כך באקראי, לא אותה תמונה פעמיים ברצף
    heroBg.dataset.hero = n;
  }

  // ===== Google Analytics: ספירת צפיות לפי עמוד =====
  var GA_ID = 'G-DE12T9YLRG', lastViewed = null;
  window.dataLayer = window.dataLayer || [];
  function gtag(){ window.dataLayer.push(arguments); }
  gtag('js', new Date());
  // צפיות נשלחות ידנית בכל מעבר עמוד. בלי Google Signals ובלי התאמת פרסומות
  gtag('config', GA_ID, { send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false });
  (function(){
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  })();
  function sendPageView(id, title){
    if(id === lastViewed) return;                      // לא סופרים פעמיים אותו עמוד ברצף
    lastViewed = id;
    var hash = id === 'news' ? '' : '#' + id;
    gtag('event', 'page_view', {
      page_title: title,
      page_location: location.origin + location.pathname + hash,
      page_path: location.pathname + hash
    });
  }

  // ===== אריח בדף הבית נפתח למסך מלא, ובחזרה העמוד מתכווץ אל האריח =====
  var vtRun = null, homeY = null, vtSkip = false, curPage = null;
  function vtStill(){ return !Element.prototype.animate || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function tileOf(id){ return document.querySelector('#news a.tile[data-goto="' + id + '"]'); }
  // הפעלה אחת לשני הכיוונים: page מוצג מעל הכול, וגזור לצורת האריח בתחילת הדרך או בסופה
  function vtPlay(page, tile, opening, top, done){
    var root = document.documentElement, r = tile.getBoundingClientRect(), cs = getComputedStyle(tile);
    var small = 'inset(' + r.top + 'px ' + (root.clientWidth - r.right) + 'px ' + (window.innerHeight - r.bottom) + 'px ' + r.left + 'px round ' + cs.borderTopLeftRadius + ')';
    var full = 'inset(0px 0px 0px 0px round 0px)';
    var cover = document.createElement('div'), copy = tile.cloneNode(true);
    cover.className = 'vt-cover'; cover.setAttribute('aria-hidden', 'true'); cover.style.background = cs.backgroundColor;
    copy.classList.remove('rv', 'in'); copy.tabIndex = -1;
    copy.style.left = r.left + 'px'; copy.style.top = r.top + 'px'; copy.style.width = r.width + 'px'; copy.style.height = r.height + 'px';
    cover.appendChild(copy); page.appendChild(cover);
    root.classList.add('vt'); page.classList.add('vt-over', 'vt-page'); page.scrollTop = top;
    var ms = opening ? 520 : 440, opt = {duration:ms, easing:'cubic-bezier(.3,0,0,1)', fill:'both'};
    var a = page.animate({clipPath: opening ? [small, full] : [full, small]}, opt);
    var b = cover.animate({opacity: opening ? [1, 0] : [0, 1]}, {duration: opening ? 300 : 240, delay: opening ? 40 : 60, easing:'ease', fill:'both'});
    var t = 0, ic = page.querySelector('.page-head .ic svg');
    if(opening){
      t = setTimeout(function(){ topbar.classList.remove('float'); root.classList.add('vt-in'); }, 130);
      if(ic) ic.animate({transform:['rotate(-50deg) scale(.5)', 'none']}, {duration:900, easing:'cubic-bezier(.34,1.56,.5,1)'});
    }
    var over = false;
    function end(){
      if(over) return; over = true; vtRun = null; clearTimeout(t);
      done();
      a.cancel(); b.cancel(); cover.remove();
      page.classList.remove('vt-over'); root.classList.remove('vt', 'vt-in');
      if(opening){ window.scrollTo(0,0); syncTopbar(); }
    }
    a.onfinish = end; vtRun = end;
  }
  function openTile(tile, id){
    var page = document.getElementById(id);
    if(vtRun) return;
    if(!page || vtStill()){ go(id); return; }
    homeY = window.scrollY;
    page.classList.add('active');
    vtPlay(page, tile, true, 0, function(){ go(id); });
  }
  // החלקת "חזור" באייפון כבר מגיעה עם הנפשה של המכשיר, ולכן לא מוסיפים עליה
  window.addEventListener('popstate', function(e){ vtSkip = !!e.hasUAVisualTransition; });

  // ===== מעבר בין עמודים =====
  function show(id){
    if(vtRun) vtRun();
    var target = id ? document.getElementById(id) : null;
    var item = null;
    if(target && !target.classList.contains('page')){  // קישור ישיר לפריט בתוך עמוד (למשל הודעה)
      item = target; target = target.closest('.page');
    }
    if(!target || !target.classList.contains('page')) target = document.getElementById('news');
    // חזרה מאחד מארבעת העמודים לדף הבית: העמוד נשאר מוצג עד סוף ההתכווצות
    var from = curPage, tile = from && target.id === 'news' && from !== target && !item && !vtSkip && !vtStill() ? tileOf(from.id) : null;
    var fromY = window.scrollY, top = tile && homeY !== null ? homeY : 0;
    vtSkip = false; curPage = target; if(target.id === 'news') homeY = null;
    pages.forEach(function(p){
      p.classList.toggle('active', p === target || (!!tile && p === from));
      if(p !== target && !(tile && p === from)) p.classList.remove('vt-page');
    });
    if(tile){ document.documentElement.classList.add('vt'); from.classList.add('vt-over', 'vt-page'); target.classList.add('vt-page'); from.scrollTop = fromY; }
    var navId = target.dataset.parent || target.id;    // עמוד משנה מדגיש את עמוד האב בתפריט
    if(navId === 'news' && lastNav !== 'news') pickHero();  // נכנסו לדף הבית: תמונת שער חדשה
    lastNav = navId;
    document.documentElement.dataset.nav = navId;      // מאפשר עיצוב לפי עמוד (תמונת השער בעמוד ההודעות)
    var h2 = target.querySelector('.page-head h2');
    var pageTitle = target.dataset.title || (h2 ? h2.textContent : '');
    var tbText = document.getElementById('tbText');
    if(tbText) tbText.textContent = pageTitle;
    // כותרת הלשונית לפי העמוד
    document.title = (target.id === 'news' ? 'נמל הבית | חיל הים' : pageTitle + ' | נמל הבית');
    sendPageView(target.id, document.title);
    document.querySelectorAll('.drawer nav a').forEach(function(a){ a.classList.toggle('active', a.dataset.page === navId); });
    markSeen(navId);
    refreshDots(navId);
    if(typeof syncTopbar === 'function') syncTopbar();
    if(item){
      if(item.tagName === 'DETAILS') item.open = true;
      setTimeout(function(){
        item.scrollIntoView({behavior:'smooth', block:'start'});
        item.classList.remove('flash'); void item.offsetWidth; item.classList.add('flash');
      }, 80);
    } else {
      window.scrollTo(0,top);
      // הדפדפן קופץ לעוגן (#edu וכד') אחרי הטעינה – מחזירים לראש העמוד כדי שהכותרת תיראה
      setTimeout(function(){ if(curPage === target) window.scrollTo(0,top); }, 0);
      setTimeout(function(){ if(curPage === target) window.scrollTo(0,top); }, 80);
      if(tile){
        var tr = tile.getBoundingClientRect();
        if(tr.bottom > 0 && tr.top < window.innerHeight) vtPlay(from, tile, false, fromY, function(){ from.classList.remove('active', 'vt-page'); });
        else { from.classList.remove('active', 'vt-page', 'vt-over'); document.documentElement.classList.remove('vt'); }
        syncTopbar();
      }
    }
  }
  function go(id){
    var samePage = location.hash === '#' + id;         // לחיצה על העמוד הנוכחי לא מוסיפה צעד להיסטוריה
    show(id);
    // כל מעבר נרשם בהיסטוריה, כדי ש"חזור" בטלפון יחזיר לעמוד הקודם ולא ייצא מהאתר
    if(!samePage){ try{ history.pushState(null, '', '#' + id); }catch(err){} }
  }
  // קישורים פנימיים בתוך העמודים (למשל לעמוד משנה וחזרה)
  document.querySelectorAll('[data-goto]').forEach(function(a){
    a.addEventListener('click', function(e){ e.preventDefault(); if(a.matches('#news a.tile')) openTile(a, a.dataset.goto); else go(a.dataset.goto); });
  });
  // מעבר בין עמודים בלחיצה, גם בתצוגות שחוסמות שינוי כתובת
  // ===== מגירת התפריט =====
  var drawer = document.getElementById('drawer'), drawerBg = document.getElementById('drawerBg'), menuBtn = document.getElementById('menuBtn');
  var menuBtns = document.querySelectorAll('.menu-btn'), lastMenuBtn = menuBtn;
  function openDrawer(){
    drawer.classList.add('open'); drawerBg.classList.add('open');
    drawer.setAttribute('aria-hidden','false'); menuBtns.forEach(function(b){ b.setAttribute('aria-expanded','true'); });
    document.documentElement.classList.add('drawer-open');
  }
  function closeDrawer(){
    drawer.classList.remove('open'); drawerBg.classList.remove('open');
    drawer.setAttribute('aria-hidden','true'); menuBtns.forEach(function(b){ b.setAttribute('aria-expanded','false'); });
    document.documentElement.classList.remove('drawer-open');
  }
  menuBtns.forEach(function(b){ b.addEventListener('click', function(){ lastMenuBtn = b; openDrawer(); }); });
  document.getElementById('drawerClose').addEventListener('click', closeDrawer);
  drawerBg.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeDrawer(); });
  // הפס העליון: שקוף מעל השער, וגלולה צפה אחרי שגוללים מתחתיו
  var topbar = document.getElementById('topbar'), headerEl = document.querySelector('header');
  function syncTopbar(){
    var gate = document.documentElement.dataset.nav === 'news' ? headerEl : document.querySelector('.page.active .page-top');
    if(!gate) return;
    var r = gate.getBoundingClientRect(), slant = gate === headerEl ? r.height * .14 : 32;   // הצד הימני של השער נגמר מוקדם יותר
    topbar.classList.toggle('float', r.bottom - slant < 72);
  }
  window.addEventListener('scroll', syncTopbar, {passive:true});
  window.addEventListener('resize', syncTopbar);
  document.getElementById('tbTitle').addEventListener('click', function(){ window.scrollTo({top:0, behavior:'smooth'}); });
  syncTopbar();

  // ===== שער עם עומק (פרלקסה) בדף הבית =====
  // כותבים רק את מרחק הגלילה למשתנה ‎--py; התנועה עצמה מוגדרת ב-CSS (רק בדף הבית, וכבויה כשמבקשים להפחית תנועה)
  var pxReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null, pxTick = false, pxLast = -1;
  function syncParallax(){
    pxTick = false;
    var y = (pxReduce && pxReduce.matches) ? 0 : Math.max(0, Math.min(window.scrollY || 0, headerEl.offsetHeight));
    y = Math.round(y);
    if(y === pxLast) return;
    pxLast = y;
    document.documentElement.style.setProperty('--py', y);
  }
  window.addEventListener('scroll', function(){ if(!pxTick){ pxTick = true; requestAnimationFrame(syncParallax); } }, {passive:true});
  syncParallax();

  document.querySelectorAll('.drawer nav a').forEach(function(a){
    a.addEventListener('click', function(e){ e.preventDefault(); go(a.dataset.page); closeDrawer(); });
  });
  // קישור ישיר לעמוד או להודעה, למשל ...#plans או ...#msg-gantt27
  window.addEventListener('hashchange', function(){
    closeDrawer();                                     // "חזור" סוגר גם את התפריט וחלונות פתוחים
    var openSheet = document.getElementById('jobsSheet');
    if(openSheet && openSheet.classList.contains('open')) document.getElementById('jobsClose').click();
    show(location.hash.slice(1));
  });
  show(location.hash.slice(1));
  // הדפדפן גולל לעוגן של העמוד אחרי הטעינה; בעמוד שלם (ולא הודעה) מחזירים לראש כדי שהכותרת תיראה
  window.addEventListener('load', function(){
    var t = document.getElementById(location.hash.slice(1));
    if(!t || t.classList.contains('page')){ window.scrollTo(0,0); setTimeout(function(){ window.scrollTo(0,0); }, 60); }
  });

  // ===== מספר התוכניות על שערי ההשכלה (ארץ / חו״ל) =====
  document.querySelectorAll('[data-count-for]').forEach(function(el){
    var list = document.getElementById(el.dataset.countFor);
    if(list) el.textContent = list.querySelectorAll('a.perk').length + ' תוכניות';
  });

  // ===== סינון תוכניות (השכלה והעשרה) =====
  (function(){
    document.querySelectorAll('.filters').forEach(function(box){
      var list = document.getElementById(box.dataset.filterFor);
      if(!list) return;
      var items = Array.prototype.slice.call(list.children);
      var empty = list.parentNode.querySelector('.f-empty');
      var count = box.querySelector('.f-count');
      var state = {corps:'', pop:''};
      var corpsSel = box.querySelector('select[data-key="corps"]');
      var ALL_CORPS = corpsSel ? corpsSel.querySelectorAll('option').length - 1 : 99;
      function split(v){ return (v || '').split(',').map(function(x){ return x.trim(); }).filter(Boolean); }
      // תוויות על כל תוכנית לפי הנתונים שלה
      items.forEach(function(it){
        var tags = it.querySelector('.p-tags'); if(!tags) return;
        var corps = split(it.dataset.corps);
        // תוכנית שמתאימה לכל המערכים מקבלת תווית אחת במקום שש
        tags.innerHTML = (corps.length >= ALL_CORPS ? '<span class="p-tag">כל המערכים</span>'
                           : corps.map(function(c){ return '<span class="p-tag">מערך ' + c + '</span>'; }).join('')) +
                         split(it.dataset.pop).map(function(c){ return '<span class="p-tag pop">' + c + '</span>'; }).join('');
      });
      function apply(){
        var shown = 0;
        items.forEach(function(it){
          var ok = (!state.corps || split(it.dataset.corps).indexOf(state.corps) > -1) &&
                   (!state.pop   || split(it.dataset.pop).indexOf(state.pop) > -1);
          it.style.display = ok ? '' : 'none';
          if(ok) shown++;
        });
        if(empty) empty.hidden = shown > 0;
        // מפה: מסתירים את הנקודה של תוכנית שלא מתאימה לסינון
        var page = box.closest('.page');
        items.forEach(function(it){
          if(!it.dataset.goto || !page) return;
          page.querySelectorAll('[data-pin="' + it.dataset.goto + '"]').forEach(function(p){ p.style.display = it.style.display; });
        });
        if(count) count.textContent = 'מוצגות ' + shown + ' מתוך ' + items.length + ' תוכניות';
      }
      box.querySelectorAll('select[data-key]').forEach(function(sel){
        sel.addEventListener('change', function(){
          state[sel.dataset.key] = sel.value;
          sel.closest('.f-sel').classList.toggle('active', !!sel.value);
          apply();
        });
      });
      apply();
    });
  })();

  // ===== שיתוף =====
  var toastEl = document.getElementById('toast'), toastT;
  function toast(msg){
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function(){ toastEl.classList.remove('show'); }, 2200);
  }
  function copyText(txt){
    if(navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(txt);
    return new Promise(function(res, rej){
      var ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly','');
      ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      try{ document.execCommand('copy') ? res() : rej(); }catch(e){ rej(e); } ta.remove();
    });
  }
  document.querySelectorAll('[data-share]').forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.stopPropagation();
      var url = location.href.split('#')[0] + '#' + btn.dataset.share;
      var title = btn.dataset.title || document.title;
      if(navigator.share){
        navigator.share({title: title, text: title + ' – נמל הבית', url: url}).catch(function(){});
      } else {
        copyText(url).then(function(){ toast('הקישור הועתק'); }, function(){ prompt('העתק את הקישור:', url); });
      }
    });
  });

  // ===== כפתור פניות בתחתית כל עמוד =====
  var CONTACT_EMAIL = 'segelnavy@gmail.com';
  var CONTACT_SUBJECT = 'פנייה לנמל הבית';
  document.querySelectorAll('.page').forEach(function(p){
    var title = p.querySelector('.page-head h2');
    var box = document.createElement('div');
    box.className = 'contact';
    var home = p.id === 'news';                         // בדף הבית: כותרת גדולה
    box.innerHTML =
      '<div class="c-txt"><h3' + (home ? ' class="big fill"' : '') + '>יש לך שאלה?</h3>' +
        '<span class="c-mail" dir="ltr">' + CONTACT_EMAIL + '</span></div>' +
      '<p class="c-warn">נא לשלוח הודעות ללא פרטים מסווגים</p>' +
      '<div class="c-actions">' +
        '<a class="contact-btn" href="#" role="button">' +
          '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>' +
          'שליחת פנייה' +
        '</a>' +
        '<button class="copy-btn" type="button" aria-label="העתקת כתובת המייל">' +
          '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>' +
          (home ? 'העתקת המייל' : 'העתקה') +
        '</button>' +
      '</div>';
    function mailto(e){
      e.preventDefault();
      var subject = CONTACT_SUBJECT + (title ? ' – ' + title.textContent : '');
      window.location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject);
    }
    box.querySelector('.contact-btn').addEventListener('click', mailto);
    box.querySelector('.copy-btn').addEventListener('click', function(){
      copyText(CONTACT_EMAIL).then(function(){ toast('כתובת המייל הועתקה'); }, function(){ toast(CONTACT_EMAIL); });
    });
    p.appendChild(box);
  });

  // ===== שעון מקומי בעמודי תוכניות הלימוד (לפי data-tz, כולל שעון קיץ/חורף) =====
  (function(){
    var IL = 'Asia/Jerusalem';
    function offsetMin(tz, d){
      var p = new Intl.DateTimeFormat('en-US', {timeZone:tz, hour12:false, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit'}).formatToParts(d);
      var o = {}; p.forEach(function(x){ o[x.type] = x.value; });
      var asUTC = Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour % 24, +o.minute);
      return Math.round((asUTC - d.getTime()) / 60000);
    }
    var clocks = [];
    document.querySelectorAll('.np-clock[data-tz]').forEach(function(box){
      var tz = box.dataset.tz;
      clocks.push({
        tz: tz, city: box.dataset.city || '',
        tEl: box.querySelector('.np-time'), dEl: box.querySelector('.np-date'), fEl: box.querySelector('.np-diff'),
        fTime: new Intl.DateTimeFormat('en-GB', {timeZone:tz, hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false}),
        fDate: new Intl.DateTimeFormat('he-IL', {timeZone:tz, weekday:'long', day:'numeric', month:'long'})
      });
    });
    if(!clocks.length) return;
    function hours(n){ return n === 1 ? 'בשעה אחת' : 'ב־' + n + ' שעות'; }
    function tick(){
      var now = new Date(), il = offsetMin(IL, now);
      clocks.forEach(function(c){
        c.tEl.textContent = c.fTime.format(now);
        c.dEl.textContent = c.fDate.format(now);
        var diff = (il - offsetMin(c.tz, now)) / 60;
        c.fEl.textContent = diff === 0 ? 'אותה שעה כמו בישראל'
          : c.city + (diff > 0 ? ' מאחורי ישראל ' : ' לפני ישראל ') + hours(Math.abs(diff));
      });
    }
    tick();
    setInterval(tick, 1000);
  })();

  // ===== לוחות מתחלפים (data-steps): לוח אחד בכל פעם, כפתורי המשך וחזרה =====
  document.querySelectorAll('[data-steps]').forEach(function(box){
    var steps = box.querySelectorAll('.step');
    var prev = box.querySelector('.steps-btn.prev'), next = box.querySelector('.steps-btn.next');
    var count = box.querySelector('.steps-count');
    var cur = 0;
    function show(i){
      cur = Math.max(0, Math.min(steps.length - 1, i));
      steps.forEach(function(s, k){ s.hidden = k !== cur; });
      prev.hidden = cur === 0;
      next.hidden = cur === steps.length - 1;
      count.textContent = (cur + 1) + ' מתוך ' + steps.length;
      (cur === 0 ? next : prev).focus({preventScroll:true});
    }
    [prev, next].forEach(function(b){
      b.addEventListener('click', function(){ show(cur + Number(b.dataset.dir)); });
    });
  });

  // ===== הוספה למסך הבית =====
  (function(){
    var root = document.documentElement;
    var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
    if(standalone){ root.classList.add('standalone'); }

    var sheet = document.getElementById('installSheet');
    var tabs = sheet.querySelectorAll('.os-tabs button');
    var panes = sheet.querySelectorAll('.os-pane');
    function pick(os){
      tabs.forEach(function(t){ var on = t.dataset.os === os; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
      panes.forEach(function(p){ p.classList.toggle('on', p.dataset.pane === os); });
    }
    tabs.forEach(function(t){ t.addEventListener('click', function(){ pick(t.dataset.os); }); });

    var ua = navigator.userAgent || '';
    var isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    pick(/Android/i.test(ua) ? 'android' : (isIOS ? 'ios' : 'ios'));

    function open(){ sheet.classList.add('open'); sheet.setAttribute('aria-hidden','false'); }
    function close(){ sheet.classList.remove('open'); sheet.setAttribute('aria-hidden','true'); }
    document.getElementById('installBtn').addEventListener('click', function(){
      if(typeof closeDrawer === 'function') closeDrawer();
      setTimeout(open, 200);
    });

    // הודעה רק בדף הבית, רק בכניסה הראשונה לאתר, ולא מוצגת שוב אחרי שנסגרה
    var banner = document.getElementById('a2hs'), bannerT, bannerWait, bannerShown = false;
    function hideBanner(){
      clearTimeout(bannerWait);
      if(banner.hidden) return;
      banner.classList.remove('show'); clearTimeout(bannerT);
      setTimeout(function(){ banner.hidden = true; }, 350);
    }
    function dismissBanner(){ store('a2hsDone', true); hideBanner(); }
    function maybeBanner(){
      if(root.dataset.nav !== 'news'){ hideBanner(); return; }
      if(standalone || bannerShown || visits > 1 || store('a2hsDone')) return;
      clearTimeout(bannerWait);
      bannerWait = setTimeout(function(){
        if(root.dataset.nav !== 'news') return;
        bannerShown = true;
        banner.hidden = false;
        requestAnimationFrame(function(){ requestAnimationFrame(function(){ banner.classList.add('show'); }); });
        bannerT = setTimeout(hideBanner, 15000);           // נעלמת לבד אחרי 15 שניות
      }, 1500);
    }
    maybeBanner();
    // מעבר לעמוד אחר מסתיר את ההודעה; חזרה לדף הבית בכניסה הראשונה מציגה אותה (אם עוד לא הוצגה)
    new MutationObserver(maybeBanner).observe(root, {attributes: true, attributeFilter: ['data-nav']});
    document.getElementById('a2hsX').addEventListener('click', dismissBanner);
    document.getElementById('a2hsGo').addEventListener('click', function(){ dismissBanner(); open(); });
    document.getElementById('sheetClose').addEventListener('click', close);
    sheet.addEventListener('click', function(e){ if(e.target === sheet) close(); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape') close(); });

    // באנדרואיד/Chrome: כפתור התקנה ישירה כשהדפדפן מאפשר
    var deferred = null, now = document.getElementById('installNow');
    window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); deferred = e; now.classList.add('show'); });
    now.addEventListener('click', function(){
      if(!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function(){ deferred = null; now.classList.remove('show'); close(); });
    });
    window.addEventListener('appinstalled', function(){ root.classList.add('standalone'); close(); hideBanner(); });
  })();

  // ===== מצב יום / לילה =====
  var root = document.documentElement;
  var darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function isDark(){
    var t = root.getAttribute('data-theme');
    if(t) return t === 'dark';
    return !!(darkQuery && darkQuery.matches);
  }
  function syncTheme(){
    var dark = isDark();
    root.classList.toggle('is-dark', dark);
    var meta = document.querySelector('meta[name="theme-color"]');
    if(meta) meta.setAttribute('content', dark ? '#050f1d' : '#061a33');
  }
  try{
    var saved = localStorage.getItem('theme');
    if(saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved);
  }catch(err){}
  syncTheme();
  if(darkQuery && darkQuery.addEventListener) darkQuery.addEventListener('change', syncTheme);
  document.getElementById('themeBtn').addEventListener('click', function(){
    var next = isDark() ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try{ localStorage.setItem('theme', next); }catch(err){}
    syncTheme();
  });
  // ===== כרטיסיות נפתחות: פתיחה וסגירה בגלישה, אחת בכל פעם =====
  (function(){
    var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var DUR = 320, EASE = 'cubic-bezier(.2,.8,.2,1)';
    function still(){ return !!(reduce && reduce.matches) || !Element.prototype.animate; }
    function h(el){ return el.getBoundingClientRect().height; }
    function stop(d){ if(d._anim){ d._anim.cancel(); d._anim = null; } d.style.overflow = ''; }
    function slide(d, from, to, done){
      d.style.overflow = 'hidden';
      var m = d.classList.contains('msg');               // הודעות: מעט יותר לאט, כדי שהצבע והעיגול ייראו
      var a = d.animate({height:[from + 'px', to + 'px']}, {duration:m ? 450 : DUR, easing:m ? 'cubic-bezier(.2,0,0,1)' : EASE});
      d._anim = a;
      a.onfinish = function(){ d._anim = null; d.style.overflow = ''; if(done) done(); };
    }
    function reveal(d){
      var r = d.getBoundingClientRect(), vh = window.innerHeight;
      var bar = document.querySelector('.topbar'), barH = bar ? 68 : 0;                   // גובה הפס הצף כולל הרווח מעליו
      if(d.classList.contains('pol-acc') || r.top < barH){   // נושא שנפתח: ראש התיבה מתחת לפס העליון, כדי לקרוא מההתחלה
        var to = r.top - barH - 8;
        if(Math.abs(to) > 4) window.scrollBy({top:to, behavior: still() ? 'auto' : 'smooth'});
        return;
      }
      if(r.bottom <= vh - 16) return;
      var by = Math.min(r.bottom - vh + 16, r.top - 72);
      if(by > 0) window.scrollBy({top:by, behavior: still() ? 'auto' : 'smooth'});
    }
    function openAcc(d){
      var from = h(d);
      stop(d); d.classList.remove('closing'); d.open = true;
      if(still()){ reveal(d); return; }
      slide(d, from, h(d), function(){ reveal(d); });
    }
    function closeAcc(d){
      if(still()){ stop(d); d.open = false; return; }
      var from = h(d);
      stop(d); d.classList.add('closing');
      slide(d, from, h(d.querySelector('summary')) + (d.offsetHeight - d.clientHeight), function(){
        d.open = false; d.classList.remove('closing');
      });
    }
    document.querySelectorAll('details.acc').forEach(function(d){
      d.querySelector('summary').addEventListener('click', function(e){
        e.preventDefault();
        if(d.open && !d.classList.contains('closing')){ closeAcc(d); return; }
        var list = d.parentNode;
        if(!list.hasAttribute('data-multi')){          // ברשימות רגילות נפתחת כרטיסייה אחת בכל פעם
          list.querySelectorAll('details.acc[open]').forEach(function(o){
            if(o !== d && !o.classList.contains('closing')) closeAcc(o);
          });
        }
        openAcc(d);
        syncAll(list);
      });
    });
    // הודעות בדף הבית: נפתחות בגלישה כלפי מטה, כמו שאר הכרטיסיות
    document.querySelectorAll('details.msg').forEach(function(d){
      d.querySelector('summary').addEventListener('click', function(e){
        e.preventDefault();
        if(d.open && !d.classList.contains('closing')){ closeAcc(d); return; }
        d.parentNode.querySelectorAll('details.msg[open]:not(.closing)').forEach(closeAcc);   // הודעה אחת פתוחה בכל פעם
        openAcc(d);
      });
    });
    // כפתור "פתיחת כל הנושאים" מעל רשימה שאפשר לפתוח בה כמה נושאים יחד
    function syncAll(list){
      var btn = list.previousElementSibling && list.previousElementSibling.querySelector('[data-acc-all]');
      if(!btn) return;
      var items = list.querySelectorAll('details.acc'), openN = list.querySelectorAll('details.acc[open]:not(.closing)').length;
      var all = openN === items.length;
      btn.textContent = all ? 'סגירת כל הנושאים' : 'פתיחת כל הנושאים';
      btn.setAttribute('aria-expanded', all ? 'true' : 'false');
    }
    document.querySelectorAll('[data-acc-all]').forEach(function(btn){
      var list = btn.parentNode.nextElementSibling;
      btn.addEventListener('click', function(){
        var items = list.querySelectorAll('details.acc');
        var openAll = btn.getAttribute('aria-expanded') !== 'true';
        items.forEach(function(d){ stop(d); d.classList.remove('closing'); d.open = openAll; });
        syncAll(list);
      });
      list.querySelectorAll('details.acc').forEach(function(d){
        d.addEventListener('toggle', function(){ syncAll(list); });
      });
    });
  })();

  // ===== גאנט אירועים: לוח חודשי. אירוע של כמה ימים = פס רציף, אירוע של יום אחד = נקודה =====
  (function(){
    var page = document.getElementById('gantt'), data = document.getElementById('gcData');
    if(!page || !data) return;
    var MONTHS = ['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
    var DAYS = ['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'];
    function parse(iso){ var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
    function key(d){ return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function addDays(d, n){ var x = new Date(d); x.setDate(x.getDate() + n); return x; }
    function short(d){ return d.getDate() + '.' + (d.getMonth() + 1); }

    var topicName = {};
    page.querySelectorAll('.gc-chip').forEach(function(c){ topicName[c.dataset.topic] = c.textContent.trim(); });
    var events = Array.prototype.map.call(data.querySelectorAll('li'), function(li){
      var s = li.dataset.start, e = li.dataset.end || s;
      // data-topic יכול להכיל כמה נושאים (למשל "off nco"); data-note – שורת פירוט (שעה, מקום)
      return {topics: (li.dataset.topic || '').split(/\s+/).filter(Boolean), note: (li.dataset.note || '').trim(),
              title: li.textContent.trim(), s: s, e: e < s ? s : e};
    }).sort(function(a, b){ return a.s < b.s ? -1 : a.s > b.s ? 1 : (b.e > a.e ? 1 : -1); });

    var active = {}; Object.keys(topicName).forEach(function(t){ active[t] = true; });
    var today = new Date(); today.setHours(12, 0, 0, 0);
    var todayKey = key(today);
    var view = new Date(today.getFullYear(), today.getMonth(), 1, 12);
    var selKey = todayKey;
    var weeksBox = document.getElementById('gcWeeks'), titleEl = document.getElementById('gcTitle'), panel = document.getElementById('gcPanel');

    function on(ev){ return ev.topics.filter(function(t){ return active[t]; }); }   // הנושאים של האירוע שמוצגים כרגע
    function visible(){ return events.filter(function(ev){ return on(ev).length; }); }
    function names(ev){ return ev.topics.map(function(t){ return topicName[t] || ''; }).join(', '); }
    function el(tag, cls, txt){ var x = document.createElement(tag); if(cls) x.className = cls; if(txt != null) x.textContent = txt; return x; }

    function render(){
      hideTip();
      titleEl.textContent = MONTHS[view.getMonth()] + ' ' + view.getFullYear();
      weeksBox.textContent = '';
      var evs = visible();
      var start = addDays(view, -view.getDay());                 // יום ראשון של השבוע הראשון
      var last = new Date(view.getFullYear(), view.getMonth() + 1, 0, 12);
      var end = addDays(last, 6 - last.getDay());                 // שבת של השבוע האחרון
      for(var ws = start; ws <= end; ws = addDays(ws, 7)){
        var wsKey = key(ws), weKey = key(addDays(ws, 6));
        var week = el('div', 'gc-week');
        // פסים של אירועים רב-יומיים בשבוע הזה, כל אחד בשורה פנויה
        var lanes = [], bars = [];
        evs.forEach(function(ev){
          if(ev.s === ev.e || ev.e < wsKey || ev.s > weKey) return;
          var a = ev.s < wsKey ? 0 : parse(ev.s).getDay(), b = ev.e > weKey ? 6 : parse(ev.e).getDay();
          var lane = 0; while(lanes[lane] != null && lanes[lane] >= a) lane++;
          lanes[lane] = b;
          bars.push({ev: ev, a: a, b: b, lane: lane, cs: ev.s < wsKey, ce: ev.e > weKey});
        });
        week.style.gridTemplateRows = '24px' + (lanes.length ? ' repeat(' + lanes.length + ', 20px)' : '') + ' minmax(14px, auto)';
        var lastRow = lanes.length + 2;
        for(var i = 0; i < 7; i++){
          var d = addDays(ws, i), k = key(d), other = d.getMonth() !== view.getMonth();
          var dayEvs = evs.filter(function(ev){ return ev.s <= k && ev.e >= k; });
          var btn = el('button', 'gc-day' + (other ? ' other' : '') + (k === selKey ? ' sel' : ''));
          btn.type = 'button'; btn.style.gridColumn = (i + 1);
          btn.dataset.key = k;
          btn.setAttribute('aria-label', d.getDate() + ' ב' + MONTHS[d.getMonth()] + (dayEvs.length ? ', ' + dayEvs.length + ' אירועים' : ', אין אירועים'));
          if(k === selKey) btn.setAttribute('aria-current', 'date');
          week.appendChild(btn);
          var num = el('span', 'gc-num' + (other ? ' other' : '') + (k === todayKey ? ' today' : ''), d.getDate());
          num.style.gridColumn = (i + 1); num.setAttribute('aria-hidden', 'true');
          week.appendChild(num);
          var singles = dayEvs.filter(function(ev){ return ev.s === ev.e; });
          if(singles.length){
            var dots = el('span', 'gc-dots'); dots.style.gridColumn = (i + 1); dots.style.gridRow = lastRow; dots.setAttribute('aria-hidden', 'true');
            var tps = [];   // נקודה לכל נושא מוצג של כל אירוע, עד 3
            singles.forEach(function(ev){ on(ev).forEach(function(t){ tps.push(t); }); });
            tps.slice(0, 3).forEach(function(t){ var dot = el('i'); dot.dataset.topic = t; dots.appendChild(dot); });
            week.appendChild(dots);
          }
        }
        bars.forEach(function(br){
          var bar = el('span', 'gc-bar' + (br.cs ? ' cont-s' : '') + (br.ce ? ' cont-e' : ''), br.b > br.a ? br.ev.title : '');
          bar.dataset.topic = on(br.ev)[0]; bar.setAttribute('aria-hidden', 'true');
          bar.evData = br.ev;
          bar.style.gridColumn = (br.a + 1) + ' / ' + (br.b + 2);
          bar.style.gridRow = br.lane + 2;
          week.appendChild(bar);
        });
        weeksBox.appendChild(week);
      }
      renderPanel();
    }

    function renderPanel(){
      var d = parse(selKey);
      panel.textContent = '';
      panel.appendChild(el('h3', null, 'יום ' + DAYS[d.getDay()] + ', ' + d.getDate() + ' ב' + MONTHS[d.getMonth()]));
      var list = visible().filter(function(ev){ return ev.s <= selKey && ev.e >= selKey; });
      if(!list.length){ panel.appendChild(el('div', 'gc-none', 'אין אירועים ביום הזה')); return; }
      list.forEach(function(ev){
        var card = el('div', 'gc-ev'); card.dataset.topic = on(ev)[0];
        var txt = el('div');
        txt.appendChild(el('strong', null, ev.title));
        if(ev.note) txt.appendChild(el('span', 'gc-note', ev.note));
        txt.appendChild(el('span', null, (ev.s === ev.e ? short(parse(ev.s)) : short(parse(ev.s)) + '–' + short(parse(ev.e))) + ' · ' + names(ev)));
        card.appendChild(txt);
        panel.appendChild(card);
      });
    }

    // לחיצה על פס אירוע: בועה עם השם המלא, התאריכים והנושא
    var tip = null;
    function hideTip(){ if(tip){ tip.remove(); tip = null; } }
    function showTip(bar){
      hideTip();
      var ev = bar.evData;
      tip = el('div', 'gc-tip'); tip.dataset.topic = on(ev)[0]; tip.setAttribute('role', 'tooltip');
      tip.appendChild(el('strong', null, ev.title));
      if(ev.note) tip.appendChild(el('span', null, ev.note));
      tip.appendChild(el('span', null, short(parse(ev.s)) + '–' + short(parse(ev.e)) + ' · ' + names(ev)));
      weeksBox.appendChild(tip);
      var box = weeksBox.getBoundingClientRect(), r = bar.getBoundingClientRect();
      var w = tip.offsetWidth, h = tip.offsetHeight;
      var left = (r.left + r.width / 2) - box.left - w / 2;
      left = Math.max(0, Math.min(left, box.width - w));
      var top = r.top - box.top - h - 6;
      if(top < 0) top = r.bottom - box.top + 6;        // אין מקום מעל – מציגים מתחת לפס
      tip.style.left = left + 'px'; tip.style.top = top + 'px';
    }
    document.addEventListener('click', function(e){ if(tip && !e.target.closest('.gc-bar, .gc-tip')) hideTip(); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape') hideTip(); });

    weeksBox.addEventListener('click', function(e){
      var bar = e.target.closest('.gc-bar');
      if(bar){ if(tip && tip.bar === bar){ hideTip(); } else { showTip(bar); tip.bar = bar; } return; }
      if(e.target.closest('.gc-tip')){ hideTip(); return; }
      var b = e.target.closest('.gc-day'); if(!b) return;
      selKey = b.dataset.key;
      var d = parse(selKey);
      if(d.getMonth() !== view.getMonth()){ view = new Date(d.getFullYear(), d.getMonth(), 1, 12); }
      render();
      var again = weeksBox.querySelector('.gc-day[data-key="' + selKey + '"]'); if(again) again.focus({preventScroll: true});
    });
    function shift(n){
      view = new Date(view.getFullYear(), view.getMonth() + n, 1, 12);
      selKey = (view.getMonth() === today.getMonth() && view.getFullYear() === today.getFullYear()) ? todayKey : key(view);
      render();
    }
    document.getElementById('gcPrev').addEventListener('click', function(){ shift(-1); });
    document.getElementById('gcNext').addEventListener('click', function(){ shift(1); });
    page.querySelectorAll('.gc-chip').forEach(function(c){
      c.addEventListener('click', function(){
        active[c.dataset.topic] = !active[c.dataset.topic];
        c.setAttribute('aria-pressed', active[c.dataset.topic] ? 'true' : 'false');
        render();
      });
    });
    render();
  })();

  // ===== מבנה ארגוני: בחירת מחלקה וכניסת התרשים בדף הבית =====
  (function(){
    var picks = document.querySelectorAll('.org-pick button');
    var deps = Array.prototype.slice.call(document.querySelectorAll('.org-dep'));
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    picks.forEach(function(b){
      b.addEventListener('click', function(){
        picks.forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        deps.forEach(function(d){ d.hidden = d.id !== b.getAttribute('aria-controls'); });
      });
    });

    // פעם אחת בכל פתיחה של האתר
    function seen(){ try{ return sessionStorage.getItem('orgBandSeen'); }catch(e){ return null; } }
    var band = document.querySelector('.org-band');
    if(!band || reduce || !('IntersectionObserver' in window) || seen()) return;
    band.classList.add('wait');
    var io = new IntersectionObserver(function(es){
      if(!es[0].isIntersecting) return;
      io.disconnect();
      try{ sessionStorage.setItem('orgBandSeen', '1'); }catch(e){}
      band.classList.remove('wait'); band.classList.add('play');
      setTimeout(function(){ band.classList.remove('play'); }, 2600);
    }, {threshold:.7});
    io.observe(band.querySelector('.org-orb'));
  })();

  // ===== דף הבית: אותיות השער, מילוי הכותרות, כניסה בגלילה, ומונה המשרות =====
  (function(){
    var still = (pxReduce && pxReduce.matches) || !('IntersectionObserver' in window);
    var news = document.getElementById('news');
    // כל אות בכותרת השער עולה בנפרד. קורא מסך מקבל את הכותרת השלמה
    var h1 = document.getElementById('heroTitle'), txt = h1.textContent;
    h1.setAttribute('aria-label', txt); h1.textContent = '';
    txt.split('').forEach(function(c, i){
      if(c === ' '){ h1.appendChild(document.createTextNode(' ')); return; }
      var s = document.createElement('span'); s.className = 'ch'; s.setAttribute('aria-hidden', 'true'); s.style.setProperty('--i', i); s.textContent = c; h1.appendChild(s);
    });
    if(still) return;

    function once(els, threshold, fn){
      var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ io.unobserve(e.target); fn(e.target); } }); }, {threshold:threshold});
      els.forEach(function(x){ io.observe(x); });
    }
    // מילוי: כל מילה נצבעת אחרי הקודמת, פעם אחת
    var heads = Array.prototype.slice.call(news.querySelectorAll('.big.fill'));
    heads.forEach(function(h){
      var k = 0;
      Array.prototype.slice.call(h.childNodes).forEach(function(n){
        if(n.nodeName === 'BR') return;
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function(w){
          if(!w) return;
          if(!w.trim()){ frag.appendChild(document.createTextNode(' ')); return; }
          var s = document.createElement('span'); s.className = n.nodeType === 1 ? 'w ac' : 'w'; s.style.setProperty('--k', k++); s.textContent = w; frag.appendChild(s);
        });
        h.replaceChild(frag, n);
      });
    });
    once(heads, .6, function(h){ h.querySelectorAll('.w').forEach(function(w){ w.classList.add('on'); }); });
    // כניסה בגלילה
    var rv = Array.prototype.slice.call(news.querySelectorAll('.tile, .hj-n, .hj-split, .hj, .msg, .c-mail, .c-warn, .c-actions'));
    rv.forEach(function(x){ x.classList.add('rv'); if(x.classList.contains('tile')) x.style.setProperty('--d', Array.prototype.indexOf.call(x.parentNode.children, x)); });
    once(rv, .1, function(x){ x.classList.add('in'); setTimeout(function(){ x.classList.remove('rv', 'in'); }, 1100); });
    // מונה המשרות
    var n = document.getElementById('jobsHomeCount'), N = parseInt(n.dataset.count, 10);
    if(N) once([n], .5, function(){
      var t0 = performance.now();
      (function f(t){ var k = Math.max(0, Math.min(1, (t - t0) / 1200)); n.textContent = Math.round(N * (1 - Math.pow(1 - k, 3))); if(k < 1) requestAnimationFrame(f); })(t0);
    });
  })();

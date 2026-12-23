// Nimby tester page: sign-up form, live tester count, language switcher, mascot moments.
(() => {
  // Beim Aufrufen und Neuladen immer oben anfangen (der Browser würde sonst die alte Scrollposition wiederherstellen); Links mit #Anker bleiben.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  // #mitmachen sits in the hero: a saved or shared address with it should open the page at the top, like without it.
  if (location.hash === '#mitmachen') history.replaceState(null, '', location.pathname + location.search);
  if (!location.hash) { scrollTo(0, 0); addEventListener('load', () => scrollTo(0, 0), { once: true }); }
  // The Apps Script web app URL goes here (see SETUP.md). Empty = nothing is sent.
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbwmCiHqXbNiPjsuZndWaIMypTtXk2qCH_VFf9vdUNbXrELAAGmjSE8UnsbmHwEWI63K/exec';

  const form = document.querySelector('.signup__form');
  const done = document.querySelector('.signup__done');
  const status = form.querySelector('[role="status"]');
  const email = form.querySelector('#email');
  const consent = form.querySelector('input[name="consent"]');
  const button = form.querySelector('button[type="submit"]');
  const mascot = document.querySelector('[data-mascot]');
  if (ENDPOINT) form.dataset.endpoint = ENDPOINT;
  const langField = Object.assign(document.createElement('input'), { type: 'hidden', name: 'lang', value: 'de' });
  form.append(langField);
  let doneState = '';

  // ---------- language switch (DE / EN) ----------
  const EN = {
    "ta0": "What is Nimby?",
    "tb0": "Cards",
    "tb1": "Learn vocabulary with flashcards. Nimby asks each word again just before you would forget it.",
    "tb2": "Quiz",
    "tb3": "Pick the right translation from several answers. Done quickly in between.",
    "tb4": "Situations",
    "tb5": "Practise words from real everyday situations.",
    "tb6": "Statistics",
    "tb7": "Shows how many words you already know for sure.",
    "tbh": "Home",
    "tbi": "At a glance: your daily goal, what is due today and your learning streak. Hit the goal and Nimby shines with the sun.", "ph1": "Today", "ph2": "of 20", "ph3": "6 due today", "ph5": "Learn now", "ph6": "Start quiz", "ph7": "Learning language",
    "tb8": "Language packs",
    "tb9": "24 language packs in one app: thirteen languages from English, eleven more from German.", "pe2": "Language packs",
    "pl0": "French", "pl1": "Czech", "pl2": "Spanish", "pl3": "Italian", "pl4": "Swedish", "pl5": "Portuguese",
    "ta1": "A vocabulary trainer for Android that teaches you the words of a new language: with cards, quizzes and everyday sentences.",
    "ta2": "Nimby, the little cloud, learns with you. The app works offline and needs no account.",
    "t0": "Questions",
    "t2": "Help Nimby into the Play&nbsp;Store.",
    "tw": "The vocabulary trainer",
    "t3": "Try the new vocabulary app on your Android phone for 14&nbsp;days before it launches.",
    "tcta": "Sign up",
    "t4": "Sign up as a tester",
    "t5": "The email of your Google account",
    "t6": "Count me in",
    "t7b": "Important: use the same address you are signed in with on the Play Store (usually @gmail.com).",
    "t7": "I will send the instructions and the download link there.",
    "t7d": "Next: open the email, join the Google Group, get the app. It takes about two minutes.",
    "td1": "Open the email and follow the link",
    "td2": "Join the Google Group and tap “Become a tester”",
    "td3": "<b>Keep the app installed for 14 days in a row</b> and open it now and then. Only then does the test count for Google.",
    "td4": "Know someone with an Android phone? Every extra tester helps Nimby.",
    "td5": "Share the link",
    "td6": "Use a different address",
    "tk2": "The countries that light up speak a language from the app.",
    "tk3": "Swipe across the globe or turn the dial. The countries that light up speak a language from the app.",
    "tl1": "11 languages to learn from German",
    "tl2": "13 languages to learn from English",
    "t8": "My address may be stored for the test. <a href=\"rechtliches.html#datenschutz\" target=\"_blank\" rel=\"noopener\">Privacy</a>",
    "t9": "Thanks, you’re in.",
    "t10": "Twelve people, fourteen days in a row.",
    "t11": "Google asks for at least that many testers before a new app may enter the Play Store. Everyone who joins brings Nimby one step closer.",
    "t13": "Today",
    "t14": "Enter your email",
    "t15": "Enter the email of your Google account at the top and tick the privacy box.",
    "t16": "A few minutes later",
    "t17": "Get the email",
    "t18": "Follow the three steps in the email. It takes about two minutes.",
    "t19": "Days 1 to 14",
    "t20": "Keep it installed",
    "t21": "Learn a few words now and then. And keep going afterwards if you like.",
    "t22": "Afterwards",
    "t23": "Tell me how it went",
    "t24": "Just reply to the email. Every bit of feedback counts.",
    "ph0": "Good morning, Mary", "ph4": "12 days learning streak", "ph8": "German", "ph9": "Level", "ph10": "Intermediate (B1–B2)", "ph11": "My lists", "ph12": "Exam in June", "ph13": "128 words", "ph14": "Learn", "pe3": "Loaded", "pe4": "More languages", "pk0": "4,886 words · 5.8 MB", "pk1": "4,249 words · 2.8 MB", "pk2": "4,205 words · 4.1 MB", "pk3": "3,835 words · 3.1 MB", "pk4": "3,763 words · 1.6 MB", "pk5": "4,124 words · 3.5 MB", "pk6": "3,987 words · 2.7 MB", "pk7": "3,705 words · 2.5 MB", "pk8": "3,680 words · 2.9 MB", "pl6": "English", "pl7": "Dutch", "pl8": "Polish", "pl9": "Russian", "pn6": "Stats", "pc0": "20 / 20 cards", "pf0": "B1–B2", "pf1": "richten", "pf3": "Partizip: richtend<br>verb", "pf4": "Listen", "pf7": "straighten · judge · direct", "pf8": "Der Kieferorthopäde richtet die Zähne.", "pf10": "&larr; Hard · Swipe · Easy &rarr;", "pf11": "obwohl", "pf12": "conjunction", "pf13": "Report an error", "pq0": "What does this mean…", "pq1": "weder", "pq3": "both", "pq4": "instead of", "pq5": "as far as", "pq6": "neither", "pq7": "Next", "psk": "40 sentences", "pw1": "Daily goal: 20 cards", "sn0": "2941", "pw6": "“Known” only counts after several correct reviews spread over multiple days – not after a single study session.", "pw7": "Vocabulary by level", "sv0": "893/1278", "sv1": "206/2874", "sv2": "1/249", "sv3": "0/20", "pw8": "Success rate", "pw9": "Cards rated “Easy” and correct quiz answers, out of all reviews.", 
    "pn1": "Home",
    "pn2": "Learn",
    "pn3": "Words",
    "pn4": "Statistics",
    "pt1": "Cards",
    "pt2": "Quiz",
    "pt3": "Situations",
    "pw0": "Learned this week",
    "pw2": "New",
    "pw3": "Learning",
    "pw4": "Known",
    "ps0": "Work and applications",
    "ps1": "Doctor and emergencies",
    "ps2": "Paperwork",
    "ps3": "Shopping",
    "ps4": "Bank and money",
    "ps5": "Restaurant",
    "ps6": "Getting to know people",
    "ps7": "University",
    "ps8": "Accommodation",
    "ps9": "Travel and transport",
    "pd0": "Tue",
    "pd1": "Wed",
    "pd2": "Thu",
    "pd3": "Fri",
    "pd4": "Sat",
    "pd5": "Sun",
    "pd6": "Mon",
    "tk1": "Point at or tap a country. The ones that light up speak a language from the app.",
    "t25": "24 language packs to try",
    "t26": "What is inside the app?",
    "t28": "3,000 to 4,900 core words per language. You learn offline, with no account and no tracking.",
    "t37": "Questions before you join",
    "t38": "Why the email of my Google account?",
    "t39": "Google unlocks tests for Google accounts. Use the address from your Play Store.",
    "t40": "Which phone do I need?",
    "t41": "An Android phone with version 8 or newer. Nimby isn’t on iPhone yet.",
    "t42": "Does the test cost anything?",
    "t43": "No. You download the app free from the Play Store.",
    "t44": "What happens to my address?",
    "t45": "It sits in a private list only I can see. One email and I delete it. <a href=\"rechtliches.html#datenschutz\">Privacy notice</a>",
    "t46": "Can I leave early?",
    "t47": "Yes. But Google only counts 14 days in a row.",
    "t48": "Join in, every bit of support counts.",
    "t49": "Sign up",
    "t50": "<b>Nimby</b> is a vocabulary app for Android by Youligo.",
    "t51": "Legal notice",
    "tfoot": "Privacy",
    "tskip": "Skip to content",
    "tspots1": "Already in:",
    "tspots2": "testers"
  };
  const MSG = {
    de: {
      title: 'Nimby – Der Vokabeltrainer: jetzt testen',
      invalid: 'Die Adresse ist unvollständig. Schreib sie so: name@gmail.com.',
      empty: 'Trag hier die E-Mail deines Google-Kontos ein.',
      copied: 'Link kopiert',
      rank: (n) => `Du bist Tester Nr.&nbsp;${fmt(n)}. Hol Nr.&nbsp;${fmt(n + 1)} dazu!`,
      shareText: 'Hilf Nimby in den Play Store: 14 Tage eine neue Vokabel-App für Android testen.',
      consent: 'Setz bitte den Haken, damit ich deine Adresse speichern darf.',
      offline: 'Nichts gesendet: Das Formular ist noch nicht verbunden.',
      sending: 'Wird gesendet…',
      limit: 'Gerade melden sich sehr viele an. Versuch es in einer Stunde noch einmal.',
      failed: 'Das hat nicht geklappt. Versuch es in einer Minute noch einmal.',
      done: () => 'Die Mail mit der Anleitung für die weiteren Schritte ist unterwegs an <b></b>. Schau auch in deinem Spam-Ordner nach.',
      already: 'Du bist schon eingetragen. Die Mail ist an dich rausgegangen. Schau auch im Spam-Ordner nach.',
      typo: (a) => `Meintest du <b>${a}</b>? <button type="button" class="link-btn" data-fix>Übernehmen</button> oder <button type="button" class="link-btn" data-keep>Nein, meine Adresse stimmt</button>`,
      other: 'Das ist keine Gmail-Adresse. Passt sie zu deinem Google-Konto im Play Store? Dann drück noch einmal auf „Ich teste mit“.',
      net: 'Du scheinst offline zu sein. Prüf deine Verbindung und versuch es noch einmal.',
      mail: 'Klappt es weiter nicht? <a data-mailto>Schick mir deine Adresse einfach per Mail.</a>',
    },
    en: {
      title: 'Nimby – the vocabulary trainer: test it now',
      invalid: 'That address looks incomplete. Write it as name@gmail.com.',
      empty: 'Enter the email of your Google account here.',
      copied: 'Link copied',
      rank: (n) => `You are tester no.&nbsp;${fmt(n)}. Bring in no.&nbsp;${fmt(n + 1)}!`,
      shareText: 'Help Nimby into the Play Store: test a new vocabulary app for Android for 14 days.',
      consent: 'Please tick the box so I may store your address.',
      offline: 'Nothing was sent: this form is not connected yet.',
      sending: 'Sending…',
      limit: 'Lots of people are signing up right now. Please try again in an hour.',
      failed: 'That did not go through. Please try again in a minute.',
      done: () => 'The email with instructions for the next steps is on its way to <b></b>. Please check your spam folder too.',
      already: 'You are already signed up. The email has gone out to you. Check your spam folder too.',
      typo: (a) => `Did you mean <b>${a}</b>? <button type="button" class="link-btn" data-fix>Use it</button> or <button type="button" class="link-btn" data-keep>No, my address is right</button>`,
      other: 'That is not a Gmail address. Does it match your Google account on the Play Store? Then press “Count me in” again.',
      net: 'You seem to be offline. Check your connection and try again.',
      mail: 'Still not working? <a data-mailto>Just send me your address by email.</a>',
    },
  };
  const DE = {};
  document.querySelectorAll('[data-i18n]').forEach((el) => { DE[el.dataset.i18n] = el.innerHTML; });
  window.nimbyText = { de: DE, en: EN };   // riss.js measures the hero in both languages, so the tear is the same in both
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.dataset.ariaDe = el.getAttribute('aria-label'); });
  let lang = 'de';
  const t = (k) => MSG[lang][k];
  function setLang(next) {
    lang = next === 'en' ? 'en' : 'de';
    document.documentElement.lang = lang;
    document.title = t('title');
    const dict = lang === 'en' ? EN : DE;
    document.querySelectorAll('[data-i18n]').forEach((el) => { const v = dict[el.dataset.i18n]; if (v !== undefined) el.innerHTML = v; });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', lang === 'en' ? el.dataset.i18nAria : el.dataset.ariaDe));
    document.querySelectorAll('.langswitch__btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    langField.value = lang;
    document.querySelectorAll('[data-thanks-email]').forEach((b) => { b.textContent = email.value.trim() || 'name@gmail.com'; });
    try { localStorage.setItem('nimby-lang', lang); } catch {}
    const em = document.getElementById('email');
    if (em) em.placeholder = lang === 'en' ? 'your.address@gmail.com' : 'deine.adresse@gmail.com';
    fixSpotsWord();
    renderDone();
    if (typeof rerenderErrors === 'function') rerenderErrors();
  }
  // Große Zahlen mit Tausenderpunkt (de 1.234) bzw. -komma (en 1,234).
  const fmt = (n) => Number(n).toLocaleString(lang === 'en' ? 'en' : 'de');
  function fixSpotsWord() {
    const c = document.querySelector('[data-spots-count]'), w = document.querySelector('[data-spots-word]');
    if (c && c.dataset.n) c.textContent = fmt(c.dataset.n);
    if (c && w && lang === 'en') w.textContent = c.dataset.n === '1' ? 'tester' : 'testers';
  }

  const say = (html, bad) => { status.innerHTML = html; status.classList.toggle('is-error', !!bad); };
  const emailErr = form.querySelector('#email-error'), consentErr = form.querySelector('#consent-error');
  const fieldError = (input, box, html) => {
    box.innerHTML = html || ''; box.hidden = !html;
    if (html && !still) { const tgt = input.type === 'checkbox' ? input.closest('.check') : input; tgt.classList.remove('is-shaking'); void tgt.offsetWidth; tgt.classList.add('is-shaking'); }
    if (html && box.classList.contains('is-warn') === false) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    const ids = (input.getAttribute('aria-describedby') || '').split(' ').filter((x) => x && x !== box.id);
    if (html) ids.push(box.id);
    input.setAttribute('aria-describedby', ids.join(' '));
  };
  // Errors remember their message key, so a language switch can say them again in the new language.
  const msg = (key, arg) => { const m = t(key); return typeof m === 'function' ? m(arg) : m; };
  const errKey = (input, box, key, arg) => { box.dataset.key = key || ''; box.dataset.arg = arg || ''; fieldError(input, box, key ? msg(key, arg) : ''); };
  let lastWhy = '', lastAddr = '';
  function renderStatus() {
    if (!lastWhy) { say(''); return; }
    say(t(lastWhy) + (lastWhy !== 'limit' ? ' ' + t('mail') : ''), true);
    const m = status.querySelector('[data-mailto]');
    if (m) m.href = 'mailto:youligo.contact@proton.me?subject=' + encodeURIComponent('Nimby-Tester') + '&body=' + encodeURIComponent((lang === 'en' ? 'Please add me as a tester: ' : 'Bitte trag mich als Tester ein: ') + lastAddr);
  }
  function rerenderErrors() {
    [emailErr, consentErr].forEach((box) => { if (!box.hidden && box.dataset.key) box.innerHTML = msg(box.dataset.key, box.dataset.arg); });
    renderStatus();
  }
  const looksValid = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const TYPOS = /^(gmial|gmal|gmai|gamil|gnail|gmaill|gmail?|gemail|g-mail|gmaul|gimail)\.(com|co|con|cm|om|de|cpm|vom)$|^gmail\.(co|con|cm|om|cpm|vom|comm|de)$/;
  let warned = '', failures = 0;
  const domainCheck = (v) => {
    const at = v.lastIndexOf('@'), dom = v.slice(at + 1).toLowerCase();
    if (dom === 'gmail.com' || dom === 'googlemail.com') return null;
    if (TYPOS.test(dom)) return { typo: v.slice(0, at + 1) + 'gmail.com' };
    return { other: true };
  };

  // The Play Store hint shows on first focus and then stays, so nothing jumps under the pointer.
  email.addEventListener('focus', () => { mascot.classList.add('is-looking'); form.classList.add('is-tipped'); });
  email.addEventListener('blur', () => mascot.classList.remove('is-looking'));
  email.addEventListener('input', () => { mascot.classList.remove('is-worried'); if (!emailErr.hidden) { emailErr.classList.remove('is-warn'); fieldError(email, emailErr, ''); } });
  consent.addEventListener('change', () => { if (consent.checked) fieldError(consent, consentErr, ''); });
  emailErr.addEventListener('click', (e) => {
    // A typo is only waved through by an explicit "my address is right", never by pressing the button again.
    if (e.target.closest('[data-keep]')) { warned = email.value.trim(); emailErr.classList.remove('is-warn'); fieldError(email, emailErr, ''); email.focus(); return; }
    if (!e.target.closest('[data-fix]')) return;
    email.value = emailErr.dataset.fix; warned = email.value; mascot.classList.toggle('is-happy', looksValid(email.value));
    emailErr.classList.remove('is-warn'); fieldError(email, emailErr, ''); email.focus();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = email.value.trim();
    emailErr.classList.remove('is-warn');
    if (!v) { errKey(email, emailErr, 'empty'); email.focus(); return; }
    if (!looksValid(v)) { errKey(email, emailErr, 'invalid'); email.focus(); return; }
    const dc = domainCheck(v);
    if (dc && warned !== v) {
      if (!dc.typo) warned = v;
      emailErr.classList.add('is-warn');
      if (dc.typo) { emailErr.dataset.fix = dc.typo; errKey(email, emailErr, 'typo', dc.typo); }
      else errKey(email, emailErr, 'other');
      email.focus(); return;
    }
    fieldError(email, emailErr, '');
    if (!consent.checked) { errKey(consent, consentErr, 'consent'); consent.focus(); return; }
    fieldError(consent, consentErr, '');
    if (!form.dataset.endpoint) { lastWhy = ''; say(t('offline'), true); return; }

    button.setAttribute('aria-busy', 'true');
    button.disabled = true;
    const label = button.textContent;
    button.textContent = t('sending');
    lastWhy = ''; say('');
    try {
      if (navigator.onLine === false) throw new Error('net');
      let res;
      // A send that hangs gives up after 25 s, so the button never stays stuck on "sending".
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 25000);
      try { res = await fetch(form.dataset.endpoint, { method: 'POST', body: new URLSearchParams(new FormData(form)), signal: ctl.signal }); }
      catch { throw new Error(navigator.onLine === false ? 'net' : 'failed'); }
      finally { clearTimeout(timer); }
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'failed');
      doneState = data.already ? 'already' : 'done';
      rankN = !data.already && typeof data.count === 'number' && data.count > 0 ? data.count : 0;
      renderDone();
      await flyPlane(email, mascot);           // the address folds into a paper plane and flies to Nimby
      mascot.classList.add('is-happy');
      hop();
      mascot.classList.remove('is-worried');
      await swap(() => { form.hidden = true; done.hidden = false; });   // the card turns into the thank-you card
      done.focus({ preventScroll: true });
      if (typeof data.count === 'number') showCount(data.count);
    } catch (err) {
      failures += 1;
      lastWhy = err.message === 'limit' ? 'limit' : err.message === 'net' ? 'net' : 'failed';
      lastAddr = v;
      renderStatus();
      mascot.classList.remove('is-happy'); mascot.classList.add('is-worried');   // Nimby does not smile at a failure
      button.disabled = false;
      button.removeAttribute('aria-busy');
      button.textContent = label;
    }
  });
  // "Zum Eintragen" unten: hochscrollen und gleich ins Feld setzen.
  document.querySelectorAll('a[href="#mitmachen"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();   // never leave #mitmachen in the address, or opening it again starts the page scrolled down
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('mitmachen').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    if (!form.hidden) setTimeout(() => email.focus({ preventScroll: true }), calm ? 0 : 700);
  }));
  // A question that closes fades its answer out first, instead of snapping shut.
  document.querySelectorAll('.faq__list details').forEach((d) => d.querySelector('summary').addEventListener('click', (e) => {
    const a = d.querySelector('.faq__a');
    if (!d.open || still || !a) return;
    e.preventDefault();
    if (a.classList.contains('is-closing')) return;
    a.classList.add('is-closing');
    a.addEventListener('animationend', () => { a.classList.remove('is-closing'); d.open = false; }, { once: true });
  }));
  // One state change, morphed by a view transition where the browser has one.
  function swap(change) {
    if (still || !document.startViewTransition) { change(); return Promise.resolve(); }
    return document.startViewTransition(change).finished.catch(() => {});
  }
  // The typed address lifts out of the field, folds into a paper plane and flies in an arc to Nimby.
  function flyPlane(from, to) {
    if (still || !to || !from.animate) return Promise.resolve();
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    const fly = document.createElement('div');
    fly.className = 'plane'; fly.setAttribute('aria-hidden', 'true');
    fly.innerHTML = '<span class="plane__text"></span><svg class="plane__svg" viewBox="0 0 48 48"><path d="M4 22 44 6 34 42 24 28Z"/><path d="M24 28 44 6M24 28l-2 12 7-8"/></svg>';
    fly.querySelector('.plane__text').textContent = from.value;
    fly.style.left = (a.left + 16) + 'px'; fly.style.top = (a.top + a.height / 2) + 'px';
    document.body.append(fly);
    const text = fly.querySelector('.plane__text'), svg = fly.querySelector('.plane__svg');
    from.style.color = 'transparent';
    const dx = b.left + b.width * 0.42 - (a.left + 16), dy = b.top + b.height * 0.3 - (a.top + a.height / 2);
    const lift = -Math.min(110, innerHeight * 0.12);
    const fold = text.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(0.2, 0.6)', opacity: 0 }], { duration: 260, easing: 'cubic-bezier(0.7, 0, 0.84, 0)', fill: 'forwards' });
    svg.animate([{ transform: 'scale(0) rotate(-40deg)', opacity: 0 }, { transform: 'scale(1) rotate(0deg)', opacity: 1 }], { duration: 240, delay: 180, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' });
    const path = [];
    for (let i = 0; i <= 8; i++) {
      const k = i / 8, x = dx * k, y = dy * k + lift * 4 * k * (1 - k);
      const k2 = Math.min(1, k + 0.05), tx = dx * k2 - x, ty = dy * k2 + lift * 4 * k2 * (1 - k2) - y;
      const ang = i === 8 ? 10 : Math.atan2(ty, tx) * 180 / Math.PI;
      path.push({ transform: `translate(${x}px, ${y}px) rotate(${ang}deg) scale(${1 - 0.45 * k})`, opacity: k > 0.92 ? 0 : 1 });
    }
    const trip = fly.animate(path, { duration: 900, delay: 380, easing: 'cubic-bezier(0.45, 0, 0.55, 1)', fill: 'both' });
    void fold;
    return trip.finished.then(() => { fly.remove(); from.style.color = ''; }, () => { fly.remove(); from.style.color = ''; });
  }
  // After signing up: share the page with someone who has an Android phone, or start over with another address.
  const SHARE_URL = 'https://youligo-vokabeltrainer.github.io/Vokabeltrainer_become_tester/';
  const againBtn = done.querySelector('[data-again]');
  document.querySelectorAll('[data-share]').forEach((shareBtn) => shareBtn.addEventListener('click', async () => {
    const data = { title: t('title'), text: t('shareText'), url: SHARE_URL };
    if (navigator.share) { try { await navigator.share(data); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(SHARE_URL); } catch { const ta = document.createElement('textarea'); ta.value = SHARE_URL; document.body.append(ta); ta.select(); try { document.execCommand('copy'); } catch {} ta.remove(); }
    const label = shareBtn.textContent; shareBtn.textContent = t('copied');
    setTimeout(() => { shareBtn.textContent = label; }, 2200);
  }));
  if (againBtn) againBtn.addEventListener('click', () => swap(() => {
    done.hidden = true; done.style.minHeight = ''; form.hidden = false; doneState = '';
    const b = form.querySelector('.signup__send'); b.disabled = false; b.removeAttribute('aria-busy'); b.textContent = (lang === 'en' ? EN : DE).t6;
    email.select(); email.focus();
  }));
  let rankN = 0;
  // Lange Adressen dürfen nach @ und Punkten umbrechen statt mitten im Wort.
  function breakable(el, text) {
    el.textContent = '';
    // Umbruch zuerst nach dem @, dann an den Punkten der Domain; der Namensteil bleibt zusammen.
    const at = text.lastIndexOf('@');
    const parts = at < 0 ? [text] : [text.slice(0, at + 1), ...text.slice(at + 1).split(/(?<=\.)/)];
    parts.forEach((part, i) => { if (i) el.append(document.createElement('wbr')); el.append(part); });
  }
  function renderDone() {
    if (!doneState) return;
    // Höhepunkt nach dem Eintragen: die eigene Nummer und die Bitte, die nächste dazuzuholen.
    document.querySelectorAll('[data-rank]').forEach((el) => { el.hidden = !rankN; if (rankN) el.innerHTML = t('rank')(rankN); });
    const doneText = done.querySelector('[data-i18n-done]');
    if (doneState === 'already') doneText.textContent = t('already');
    else { doneText.innerHTML = t('done')(); breakable(doneText.querySelector('b'), email.value.trim()); }
  }


  // ---------- motion ----------
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll reveals (content is visible without script and under reduced motion).
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    io.unobserve(e.target);
    if (e.target.dataset.count && !still) countUp(e.target, Number(e.target.dataset.count));
  }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

  function countUp(el, to) {
    const t0 = performance.now(), dur = 1100;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur), eased = 1 - Math.pow(1 - k, 3);
      el.textContent = String(Math.round(eased * to));
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  }

  if (!still) {
    // Nimby blinks now and then.
    const blink = () => {
      mascot.classList.add('is-blinking');
      setTimeout(() => mascot.classList.remove('is-blinking'), 140);
      setTimeout(blink, 2600 + Math.random() * 3200);
    };
    setTimeout(blink, 2200);

    // Nimby's eyes follow the pointer while it is over the hero.
    const hero = document.querySelector('.hero');
    let raf = 0;
    hero.addEventListener('pointermove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = mascot.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 320);
        mascot.style.setProperty('--look-x', (dx / d * 12 * k).toFixed(1) + 'px');
        mascot.style.setProperty('--look-y', (dy / d * 10 * k).toFixed(1) + 'px');
      });
    });
    hero.addEventListener('pointerleave', () => { mascot.style.setProperty('--look-x', '0px'); mascot.style.setProperty('--look-y', '0px'); });
    // While the address field has focus, Nimby looks down at it.
    email.addEventListener('focus', () => { mascot.style.setProperty('--look-x', '-4px'); mascot.style.setProperty('--look-y', '10px'); });
    email.addEventListener('blur', () => { mascot.style.setProperty('--look-x', '0px'); mascot.style.setProperty('--look-y', '0px'); });
  }
  // Nimby smiles as soon as the address looks complete: a quiet "that looks right".
  email.addEventListener('input', () => { if (doneState) return; mascot.classList.toggle('is-happy', looksValid(email.value.trim())); });

  // Tapping Nimby: a hop and a hello in one of the app's languages, a new one each time.
  const HELLO = [
    ['Hello!', 'Englisch', 'English'], ['Bonjour !', 'Französisch', 'French'], ['¡Hola!', 'Spanisch', 'Spanish'],
    ['Ciao!', 'Italienisch', 'Italian'], ['Olá!', 'Portugiesisch', 'Portuguese'], ['Hallo!', 'Niederländisch', 'Dutch'],
    ['Hej!', 'Schwedisch', 'Swedish'], ['Cześć!', 'Polnisch', 'Polish'], ['Ahoj!', 'Tschechisch', 'Czech'],
    ['Привет!', 'Russisch', 'Russian'], ['Γεια σου!', 'Griechisch', 'Greek'], ['Hallo!', 'Deutsch', 'German'],
  ];
  const greetBtn = document.querySelector('[data-greet]'), bubble = document.querySelector('.say');
  let greetN = 0, sayTimer = 0;
  if (greetBtn && bubble) greetBtn.addEventListener('click', () => {
    let g = HELLO[greetN++ % HELLO.length];
    if (lang === 'de' && g[1] === 'Deutsch') g = HELLO[greetN++ % HELLO.length];   // German speakers get no German hello
    bubble.querySelector('[data-say-word]').textContent = g[0];
    bubble.querySelector('[data-say-lang]').textContent = lang === 'en' ? g[2] : g[1];
    bubble.hidden = false; bubble.classList.remove('is-on'); void bubble.offsetWidth; bubble.classList.add('is-on');
    hop();
    clearTimeout(sayTimer); sayTimer = setTimeout(() => { bubble.hidden = true; }, 2200);
  });
  function hop() {
    if (still) return;
    mascot.classList.remove('is-hopping'); void mascot.offsetWidth; mascot.classList.add('is-hopping');
  }

  // Live count of testers, only when the backend answers with a real number.
  const spots = document.querySelector('[data-spots]');
  function showCount(n) { spots.querySelector('[data-spots-count]').dataset.n = String(n); fixSpotsWord(); spots.hidden = false; }
  if (ENDPOINT) fetch(ENDPOINT).then((r) => r.json()).then((d) => { if (typeof d.count === 'number') showCount(d.count); }).catch(() => {});

  // Language switcher: arrow keys move between tabs; without script both lists show.
  const tabs = [...document.querySelectorAll('.seg [role="tab"]')];
  const select = (t) => tabs.forEach((x) => {
    const on = x === t;
    x.setAttribute('aria-selected', String(on));
    x.tabIndex = on ? 0 : -1;
    const panel = document.getElementById(x.getAttribute('aria-controls'));
    panel.hidden = !on;
    if (on && !still) {
      panel.querySelectorAll('li').forEach((li, n) => li.style.setProperty('--n', n));
      panel.classList.remove('is-swapping'); void panel.offsetWidth; panel.classList.add('is-swapping');
    }
  });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      select(next); next.focus();
    });
  });
  select(tabs[0]);

  // Segmented control: a thumb slides under the chosen tab.
  const seg = document.querySelector('[data-seg]');
  const thumb = Object.assign(document.createElement('span'), { className: 'seg__thumb' });
  thumb.setAttribute('aria-hidden', 'true');
  seg.prepend(thumb);
  const moveThumb = () => {
    const on = seg.querySelector('[aria-selected="true"]');
    if (!on) return;
    thumb.style.width = on.offsetWidth + 'px';
    thumb.style.transform = 'translate(' + on.offsetLeft + 'px, ' + (on.offsetTop - 4) + 'px)';
  };
  tabs.forEach((t) => t.addEventListener('click', moveThumb));
  // The page language picks the matching list: the English page starts on "I speak English".
  const followLang = () => { select(tabs[document.documentElement.lang === 'en' ? 1 : 0]); moveThumb(); };
  tabs.forEach((t) => t.addEventListener('keyup', moveThumb));
  addEventListener('resize', moveThumb);
  document.fonts && document.fonts.ready.then(moveThumb);
  moveThumb();

  // Nimby in the close section hops when clicked.
  const closeNimby = document.querySelector('[data-close-nimby]');
  closeNimby.addEventListener('click', () => {
    if (still) return;
    closeNimby.classList.remove('is-hopping'); void closeNimby.getBoundingClientRect(); closeNimby.classList.add('is-hopping');
  });

  // The sign-up card tilts a little toward the pointer.
  const card = document.querySelector('.hero__counter .card');
  if (!still && matchMedia('(hover: hover)').matches) {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--tilt-y', (x * 4).toFixed(2) + 'deg');
      card.style.setProperty('--tilt-x', (-y * 4).toFixed(2) + 'deg');
      card.classList.add('is-tilting');
    });
    card.addEventListener('pointerleave', () => { card.style.setProperty('--tilt-x', '0deg'); card.style.setProperty('--tilt-y', '0deg'); });
  }


  // The nav turns into a translucent layer once content slides under it.
  const navBar = document.querySelector('.nav');
  if (navBar) {
    let floating = null;
    const onScroll = () => { const f = window.scrollY > 8; if (f !== floating) { floating = f; navBar.classList.toggle('is-floating', f); document.documentElement.classList.toggle('is-scrolled', f); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // "Was ist Nimby": the phone shows the screen of the step nearest the middle of the window.
  const show = document.querySelector('[data-show]');
  if (show) {
    const steps = [...show.querySelectorAll('.show__step')];
    const screens = [...show.querySelectorAll('.scr')];
    let cur = -1;
    const countTo = (scr) => scr.querySelectorAll('[data-to]').forEach((b) => {
      const to = Number(document.documentElement.lang === 'en' && b.dataset.toEn ? b.dataset.toEn : b.dataset.to);
      if (still) { b.textContent = to; return; }
      const t0 = performance.now();
      const tick = (now) => { const k = Math.min(1, (now - t0) / 1400); b.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    const choose = (best) => {
      if (best === cur || best < 0) return;
      cur = best;
      steps.forEach((s, i) => s.classList.toggle('is-on', i === best));
      screens.forEach((s, i) => {
        const on = i === best;
        if (on && !s.classList.contains('is-on')) { s.classList.remove('is-on'); void s.offsetWidth; }
        s.classList.toggle('is-on', on);
      });
      if (screens[best]) countTo(screens[best]);
    };
    // Eine dünne Linie im Fenster (Handy 78 %, Computer 50 %): der Schritt, der sie kreuzt, ist dran.
    // Ein IntersectionObserver statt Messen bei jedem Scrollbild: so muss der Browser beim Scrollen kein Layout erzwingen.
    let io = null;
    const watch = () => {
      if (io) io.disconnect();
      const pct = matchMedia('(max-width: 60rem)').matches ? 78 : 50;
      io = new IntersectionObserver((es) => {
        const hit = es.filter((e) => e.isIntersecting).pop();
        if (hit) choose(steps.indexOf(hit.target));
      }, { rootMargin: `-${pct}% 0px -${99.5 - pct}% 0px` });
      steps.forEach((s) => io.observe(s));
    };
    watch();
    matchMedia('(max-width: 60rem)').addEventListener('change', watch);
    new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) show.classList.add('is-near'); }), { rootMargin: '0px 0px -15% 0px' }).observe(show);
    choose(0);
  }

  // Preview only: open the page with #vorschau to see the window without a backend.

  document.querySelectorAll('.langswitch__btn').forEach((b) => b.addEventListener('click', () => { swap(() => { setLang(b.dataset.lang); followLang(); }); }));
  let saved = null;
  try { saved = localStorage.getItem('nimby-lang'); } catch {}
  const asked = (location.search.match(/[?&]lang=(de|en)/) || location.hash.match(/^#(de|en)$/) || [])[1];
  const start = asked || saved || ((navigator.language || 'de').toLowerCase().startsWith('de') ? 'de' : 'en');
  if (start !== 'de') { setLang(start); followLang(); }

  // Computer: kommt die Sprachkarte nach dem Scrollen in die Nähe ihres Platzes, zieht die Seite sie sanft ganz ins Bild (Überschrift oben, Liste darunter sichtbar).
  const snapHead = document.querySelector('.langs__head');
  const wide = matchMedia('(min-width: 40.01rem)');
  if (snapHead) {
    let t = 0, busy = false;
    const settle = () => {
      if (!wide.matches || busy) return;
      const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const d = snapHead.getBoundingClientRect().top - pad;
      if (Math.abs(d) < 3 || Math.abs(d) > innerHeight * 0.4) return;
      busy = true;
      scrollBy({ top: d, behavior: still ? 'auto' : 'smooth' });
      setTimeout(() => { busy = false; }, 700);
    };
    addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(settle, 140); }, { passive: true });
  }
  // Computer: ist das Formular aus dem Bild gescrollt, bietet die Leiste oben „Eintragen" an.
  const ctaTarget = document.getElementById('mitmachen');
  if (ctaTarget && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => document.documentElement.classList.toggle('show-cta', !e.isIntersecting && e.boundingClientRect.top < 0)).observe(ctaTarget);
  }

  // Handy: die Sprachen über dem Globus laufen langsam von rechts nach links, ohne Ende.
  // Die Liste wird einmal verdoppelt (die Kopie ist für Screenreader versteckt), damit der Lauf nahtlos weitergeht.
  // Breiter als 40rem (z. B. Handy quer) ist das Band aus und die Kopie per CSS versteckt.
  if (!still && matchMedia('(max-width: 40rem)').matches) {
    const SPEED = 28; // px pro Sekunde
    document.querySelectorAll('.langs__list').forEach((ul) => {
      const orig = [...ul.children];
      if (!orig.length) return;
      orig.forEach((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.classList.add('is-clone'); ul.append(c); });
      ul.classList.add('is-marquee'); ul.scrollLeft = 0;
      const first = ul.children[orig.length];
      let loop = 0, pos = 0, last = 0, seen = false, raf = 0, paused = false;
      // Antippen hält das Band an, nochmal antippen lässt es weiterlaufen (bewegte Inhalte müssen sich stoppen lassen).
      ul.addEventListener('click', () => { if (!ul.classList.contains('is-marquee')) return; paused = !paused; ul.classList.toggle('is-paused', paused); last = 0; });
      const measure = () => { loop = first.offsetLeft - orig[0].offsetLeft; };
      new ResizeObserver(measure).observe(ul);
      const tick = (t) => {
        const dt = last ? Math.min(t - last, 64) : 0; last = t;
        if (loop > 0 && !paused && ul.classList.contains('is-marquee')) { pos = (pos + SPEED * dt / 1000) % loop; ul.style.setProperty('--mq', (-pos).toFixed(1) + 'px'); }
        raf = seen ? requestAnimationFrame(tick) : 0;
      };
      // Dreht jemand am Globus, steht das Band still und die Sprache des gewählten Landes rückt in die Mitte
      // (sprachkarte.js light()). Dreht der Globus wieder von allein, läuft das Band weiter.
      document.addEventListener('globe:hand', () => { ul.classList.remove('is-marquee'); ul.style.setProperty('--mq', '0px'); });
      document.addEventListener('globe:idle', () => { paused = false; ul.classList.remove('is-paused'); ul.classList.add('is-marquee'); ul.scrollLeft = 0; pos = 0; last = 0; });
      // Nur laufen, solange das Band zu sehen ist.
      new IntersectionObserver(([e]) => {
        seen = e.isIntersecting;
        if (seen && !raf) { last = 0; raf = requestAnimationFrame(tick); }
      }).observe(ul);
    });
  }
})();

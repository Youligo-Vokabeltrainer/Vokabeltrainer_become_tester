// Nimby tester page: sign-up form, live tester count, language switcher, mascot moments.
(() => {
  // The Apps Script web app URL goes here (see SETUP.md). Empty = nothing is sent.
  const ENDPOINT = '';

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

  // ---------- language switch (DE / EN) ----------
  const EN = {
    "tm0": "Thanks for testing Nimby!",
    "tm1": "I will now unlock you by hand on Google Play. After that I will send a message to <b data-thanks-email></b> with all further steps and the download link.",
    "tm2": "This can take a few days. Check your spam folder now and then too.",
    "tm3": "Got it",
    "tm4": "<b>Important:</b> Afterwards, keep the app installed for 14 days in a row without uninstalling it, and open it a few times in between. Only then does the test count for Google.",
    "ta0": "What is Nimby?",
    "tb0": "Cards",
    "tb1": "See a word, know its meaning. Nimby asks again just before you would forget it.",
    "tb2": "Quiz",
    "tb3": "Several answers, one is right. Done quickly in between.",
    "tb4": "Situations",
    "tb5": "Practise words in everyday scenes, not just one by one.",
    "tb6": "Statistics",
    "tb7": "See how many words you already know for sure.",
    "ta1": "A vocabulary trainer for Android that teaches you the words of a new language: with cards, quizzes and everyday sentences.",
    "ta2": "Nimby, the little cloud, learns with you. The app works offline and needs no account.",
    "t0": "Questions",
    "t1": "Become a tester",
    "t2": "Help Nimby into the Play&nbsp;Store.",
    "t3": "Try the new vocabulary app for Android for 14 days before it launches.",
    "t4": "Sign up as a tester",
    "t5": "Your Gmail address",
    "t6": "Count me in",
    "t7": "The Google account you use in the Play Store. After I unlock you, the instructions and download link go there.",
    "t8": "My address may be stored for the test. <a href=\"rechtliches.html#datenschutz\">Privacy</a>",
    "t9": "Thanks, you’re in.",
    "t10": "Twelve people, fourteen days in a row.",
    "t11": "That’s how many testers Google asks for before a new app may enter the Play Store. With you, one fewer is missing.",
    "t12": "Your two weeks with Nimby",
    "t13": "Today",
    "t14": "Enter your address",
    "t15": "One field, one tick. That’s all.",
    "t16": "In a few days",
    "t17": "Get the email",
    "t18": "As soon as I have unlocked you, the email with the test link and download arrives.",
    "t19": "Days 1 to 14",
    "t20": "Keep it installed",
    "t21": "Learn a few words now and then. Uninstall only after day 14.",
    "t22": "Afterwards",
    "t23": "Tell me how it went",
    "t24": "Just reply to the email. Every bit of feedback counts.",
    "t25": "24 language packs to try",
    "t26": "What’s inside Nimby",
    "t27": "Words",
    "t28": "3,000 to 4,900 core words per language",
    "t29": "Practice",
    "t30": "Cards, quizzes and everyday situations",
    "t31": "Internet",
    "t32": "Learning works offline",
    "t33": "Account",
    "t34": "None needed, no tracking",
    "t35": "Dictionary",
    "t36": "From Wiktionary, openly licensed",
    "t37": "Questions before you join",
    "t38": "Why a Gmail address?",
    "t39": "Google unlocks tests for Google accounts. Use the address from your Play Store.",
    "t40": "Which phone do I need?",
    "t41": "An Android phone with version 8 or newer. Nimby isn’t on iPhone yet.",
    "t42": "Does the test cost anything?",
    "t43": "No. You download the app free from the Play Store.",
    "t44": "What happens to my address?",
    "t45": "It sits in a private list only I can see. One email and I delete it. <a href=\"rechtliches.html#datenschutz\">Privacy notice</a>",
    "t46": "Can I leave early?",
    "t47": "Yes. But Google only counts 14 days in a row.",
    "t48": "One of twelve spots is yours.",
    "t49": "Sign up",
    "t50": "<b>Nimby</b> is a vocabulary app for Android by Youligo. The dictionaries come from Wiktionary (CC BY-SA 4.0).",
    "t51": "Legal notice",
    "tfoot": "Privacy",
    "tskip": "Skip to content",
    "tspots1": "Already in:",
    "tspots2": "of 12"
  };
  const MSG = {
    de: {
      title: 'Nimby testen: die Vokabel-App vor dem Start',
      invalid: 'Die Adresse ist unvollständig. Schreib sie so: name@gmail.com.',
      consent: 'Setz bitte den Haken, damit ich deine Adresse speichern darf.',
      offline: 'Nichts gesendet: Das Formular ist noch nicht verbunden.',
      sending: 'Wird gesendet…',
      limit: 'Gerade melden sich sehr viele an. Versuch es in einer Stunde noch einmal.',
      failed: 'Das hat nicht geklappt. Versuch es in einer Minute noch einmal.',
      done: () => 'Ich schalte dich von Hand frei, das kann ein paar Tage dauern. Dann bekommst du an <b></b> die Mail mit dem Download-Link.',
      already: 'Du bist schon eingetragen. Die Mail kommt, sobald ich dich freigeschaltet habe. Schau auch im Spam-Ordner nach.',
    },
    en: {
      title: 'Test Nimby: the vocabulary app before launch',
      invalid: 'That address looks incomplete. Write it as name@gmail.com.',
      consent: 'Please tick the box so I may store your address.',
      offline: 'Nothing was sent: this form is not connected yet.',
      sending: 'Sending…',
      limit: 'Lots of people are signing up right now. Please try again in an hour.',
      failed: 'That did not go through. Please try again in a minute.',
      done: () => 'I unlock testers by hand, which can take a few days. Then the email with the download link goes to <b></b>.',
      already: 'You are already signed up. The email comes as soon as I have unlocked you. Check your spam folder too.',
    },
  };
  const DE = {};
  document.querySelectorAll('[data-i18n]').forEach((el) => { DE[el.dataset.i18n] = el.innerHTML; });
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
  }

  const say = (text, bad) => { status.textContent = text; status.classList.toggle('is-error', !!bad); };

  email.addEventListener('focus', () => mascot.classList.add('is-looking'));
  email.addEventListener('blur', () => mascot.classList.remove('is-looking'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const okMail = email.checkValidity();
    email.toggleAttribute('aria-invalid', !okMail);
    consent.toggleAttribute('aria-invalid', okMail && !consent.checked);
    if (!okMail) { say(t('invalid'), true); email.focus(); return; }
    if (!consent.checked) { say(t('consent'), true); consent.focus(); return; }
    if (!form.dataset.endpoint) { say(t('offline'), true); return; }

    button.setAttribute('aria-busy', 'true');
    button.disabled = true;
    const label = button.textContent;
    button.textContent = t('sending');
    say('');
    try {
      const res = await fetch(form.dataset.endpoint, { method: 'POST', body: new URLSearchParams(new FormData(form)) });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'failed');
      const doneText = done.querySelector('[data-i18n-done]');
      if (data.already) doneText.textContent = t('already');
      else { doneText.innerHTML = t('done')(); doneText.querySelector('b').textContent = email.value.trim(); }
      form.hidden = true;
      done.hidden = false;
      done.focus();
      mascot.classList.add('is-happy');
      hop();
      openThanks(email.value.trim());
      if (typeof data.count === 'number') showCount(data.count);
    } catch (err) {
      say(t(err.message === 'limit' ? 'limit' : 'failed'), true);
      button.disabled = false;
      button.removeAttribute('aria-busy');
      button.textContent = label;
    }
  });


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
    // A little hop when someone clicks Nimby.
    mascot.addEventListener('click', () => hop());
  }
  function hop() {
    if (still) return;
    mascot.classList.remove('is-hopping'); void mascot.offsetWidth; mascot.classList.add('is-hopping');
  }

  // Live count of testers, only when the backend answers with a real number.
  const spots = document.querySelector('[data-spots]');
  function showCount(n) { spots.querySelector('[data-spots-count]').textContent = String(n); spots.hidden = false; }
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


  // Thank-you window after a successful sign-up.
  const thanks = document.getElementById('thanks');
  function openThanks(addr) {
    thanks.querySelectorAll('[data-thanks-email]').forEach((b) => { b.textContent = addr; });
    if (typeof thanks.showModal === 'function') thanks.showModal(); else thanks.setAttribute('open', '');
    thanks.querySelector('button').focus();
  }
  thanks.addEventListener('click', (e) => { if (e.target === thanks) thanks.close(); });   // click on the backdrop closes
  // Preview only: open the page with #vorschau to see the window without a backend.
  if (!ENDPOINT && location.hash === '#vorschau') setTimeout(() => openThanks('name@gmail.com'), 600);

  document.querySelectorAll('.langswitch__btn').forEach((b) => b.addEventListener('click', () => { setLang(b.dataset.lang); say(''); moveThumb(); }));
  let saved = null;
  try { saved = localStorage.getItem('nimby-lang'); } catch {}
  const start = saved || ((navigator.language || 'de').toLowerCase().startsWith('de') ? 'de' : 'en');
  if (start !== 'de') { setLang(start); moveThumb(); }
})();

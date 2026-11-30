(() => {
  const root = document.querySelector('#reader-interactions');
  const form = document.querySelector('#reader-comment-form');
  const like = document.querySelector('#reader-like');
  const submit = form.querySelector('button[type=submit]');
  const status = document.querySelector('#reader-status');
  const commentList = document.querySelector('#reader-comments');
  const challengeContainer = document.querySelector('#reader-challenge');
  const unavailable = 'Comments and reactions are temporarily unavailable. Please refresh to try again.';
  const visitorKey = 'techtalkpro-reader-visitor';
  let visitor;
  try {
    visitor = localStorage.getItem(visitorKey) || crypto.randomUUID();
    localStorage.setItem(visitorKey, visitor);
  } catch {
    status.textContent = 'Comments and reactions need browser storage.';
    return;
  }

  let widget;
  let script;
  let finishChallenge;
  const setBusy = busy => {
    like.disabled = busy;
    submit.disabled = busy;
  };

  async function request(action, fields = {}) {
    const response = await fetch(root.dataset.endpoint, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({action, path: root.dataset.article, visitor, ...fields}),
      signal: AbortSignal.timeout(15000),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || unavailable);
    return data;
  }

  async function refresh() {
    const data = await request('read');
    like.textContent = 'Like · ' + data.count;
    like.setAttribute('aria-pressed', String(data.liked));
    const comments = data.comments.map(comment => {
      const entry = document.createElement('p');
      if (Number.isSafeInteger(comment.id) && comment.id > 0) entry.id = 'new-comment-' + comment.id;
      const name = document.createElement('strong');
      name.textContent = comment.name;
      entry.append(name, ': ', comment.message);
      return entry;
    });
    commentList.replaceChildren(...comments);
  }

  async function getChallenge() {
    if (!script) {
      script = new Promise((resolve, reject) => {
        const loader = document.createElement('script');
        loader.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        loader.async = true;
        loader.onload = resolve;
        loader.onerror = () => {
          script = null;
          loader.remove();
          reject(new Error('Could not load the spam check.'));
        };
        document.head.append(loader);
      });
    }
    await script;
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => finishChallenge(null), 90000);
      finishChallenge = token => {
        clearTimeout(timeout);
        finishChallenge = null;
        if (token) resolve(token);
        else reject(new Error('The spam check did not complete. Try again.'));
      };
      try {
        if (widget === undefined) {
          widget = window.turnstile.render(challengeContainer, {
            sitekey: root.dataset.siteKey,
            action: 'reader_write',
            execution: 'execute',
            appearance: 'interaction-only',
            callback: token => finishChallenge?.(token),
            'error-callback': () => finishChallenge?.(null),
            'expired-callback': () => finishChallenge?.(null),
            'timeout-callback': () => finishChallenge?.(null),
          });
        }
        window.turnstile.execute(widget);
      } catch {
        finishChallenge?.(null);
      }
    });
  }

  async function write(action, fields, done) {
    setBusy(true);
    status.textContent = 'Checking your submission…';
    try {
      const challenge = await getChallenge();
      const result = await request(action, {...fields, challenge});
      status.textContent = result.message;
      done?.();
      if (action !== 'comment') {
        try {
          await refresh();
        } catch {
          status.textContent = 'Reaction saved. Refresh to see the updated count.';
          return;
        }
      }
      setBusy(false);
    } catch (error) {
      status.textContent = error.message || unavailable;
      setBusy(false);
    } finally {
      if (widget !== undefined) window.turnstile.reset(widget);
    }
  }

  like.addEventListener('click', () => {
    write(like.getAttribute('aria-pressed') === 'true' ? 'unlike' : 'like');
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(form));
    write('comment', fields, () => form.reset());
  });
  refresh().then(() => setBusy(false)).catch(() => {
    status.textContent = unavailable;
  });
})();

const $ = (id) => document.getElementById(id);

function show(text, style = '') {
  $('message').textContent = text;
  $('message').className = style;
}

function getHistory() {
  try { return JSON.parse(localStorage.getItem('history')) || []; } catch { return []; }
}

function renderList(id, items, empty) {
  $(id).replaceChildren(...(items.length ? items : [empty]).map((item) => {
    const li = document.createElement('li');
    li.append(item);
    return li;
  }));
}

function renderHistory() {
  const buttons = getHistory().map((h) => {
    const button = document.createElement('button');
    button.className = 'link';
    button.textContent = `${h.name}: ${h.id.slice(0, 22)}...`;
    button.onclick = () => checkStatus(h.id);
    return button;
  });
  renderList('history', buttons, 'No checkouts yet.');
}

async function checkout(button) {
  const label = button.textContent;
  button.disabled = true;
  button.textContent = 'Opening Stripe...';
  try {
    const type = button.dataset.type;
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);

    const name = type === 'monthly' ? 'Membership' : 'Session';
    localStorage.setItem('history', JSON.stringify([{ id: data.id, name }, ...getHistory()].slice(0, 5)));
    window.location.href = data.url;
  } catch (error) {
    show(error.message, 'error');
    button.disabled = false;
    button.textContent = label;
  }
}

async function checkStatus(id) {
  show('Verifying payment...');
  $('details').replaceChildren();
  try {
    const response = await fetch('/api/session/' + encodeURIComponent(id));
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);

    if (data.payment_status === 'paid') show('Payment successful', 'success');
    else show('Payment not completed', 'error');

    const rows = {
      'Session ID': data.id,
      'Type': data.mode === 'subscription' ? 'Monthly subscription' : 'One-time payment',
      'Amount': `${(data.amount_total / 100).toFixed(2)} ${data.currency.toUpperCase()}`,
      'Checkout status': data.status,
      'Payment status': data.payment_status,
      'Subscription ID': data.subscription_id,
      'Subscription status': data.subscription_status
    };
    for (const [key, value] of Object.entries(rows)) {
      if (!value) continue;
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = key;
      dd.textContent = value;
      $('details').append(dt, dd);
    }
  } catch (error) {
    show(error.message, 'error');
  }
}

async function loadEvents() {
  try {
    const events = await (await fetch('/api/events')).json();
    renderList('events',
      events.map((e) => `${new Date(e.time).toLocaleTimeString()}  ${e.message} (${e.type})`),
      'Waiting for Stripe events.');
  } catch { /* server band hai */ }
}

document.querySelectorAll('[data-type]').forEach((b) => (b.onclick = () => checkout(b)));
$('checkBtn').onclick = () => {
  const id = $('sessionInput').value.trim();
  if (id) checkStatus(id);
  else show('Paste a session ID first.', 'error');
};
$('clearBtn').onclick = () => { localStorage.removeItem('history'); renderHistory(); };
// Back button se wapas aane par buttons dobara enable hon
window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });

const params = new URLSearchParams(location.search);
if (params.get('session_id')) {
  checkStatus(params.get('session_id'));
  $('status').scrollIntoView();
} else if (params.get('cancelled')) {
  show('Checkout cancelled. You were not charged.', 'error');
  $('status').scrollIntoView();
}
renderHistory();
loadEvents();
setInterval(loadEvents, 4000);

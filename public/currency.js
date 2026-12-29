// Available display currencies for both catalog and admin.
const CURRENCIES = {
  USD: 'US dollar',
  EUR: 'Euro',
  KZT: 'Kazakhstani tenge'
};

// Keep original USD values so conversions never accumulate rounding errors.
let usdRate = 1;
let money = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'});

function setPrice(element, usd) {
  element.dataset.usd = usd;
  element.textContent = money.format(Number(usd) * usdRate);
}

async function loadRate() {
  const input = document.getElementById('currency');
  const result = document.getElementById('rateResult');
  const code = input.value.trim().toUpperCase();
  result.className = '';
  result.textContent = 'Loading…';
  input.disabled = true;
  try {
    if (!/^[A-Z]{3}$/.test(code)) throw new Error('Enter a three-letter code such as EUR.');
    const quote = code === 'USD' ? {rate: 1} : await api('/api/external?query=' + code);
    if (!(Number.isFinite(quote.rate) && quote.rate > 0)) throw new Error('Invalid rate.');
    money = new Intl.NumberFormat('en-US', {style: 'currency', currency: code});
    usdRate = quote.rate;
    try { localStorage.setItem('shop.currency', code); } catch {}
    document.querySelectorAll('[data-usd]').forEach(el => setPrice(el, el.dataset.usd));
    result.textContent = code === 'USD' ? 'Prices in USD' :
      `1 USD = ${quote.rate} ${code} · ${quote.date}`;
  } catch (error) {
    input.value = money.resolvedOptions().currency;
    result.className = 'error';
    result.textContent = `Exchange rate unavailable: ${error.message} Prices remain in ${money.resolvedOptions().currency}.`;
  } finally {
    input.disabled = false;
  }
}

const currencySelect = document.getElementById('currency');
for (const [code, name] of Object.entries(CURRENCIES)) {
  currencySelect.add(new Option(code + ' · ' + name, code));
}
currencySelect.addEventListener('change', loadRate);
document.addEventListener('DOMContentLoaded', () => {
  let saved;
  try { saved = localStorage.getItem('shop.currency'); } catch {}
  if (saved && Object.hasOwn(CURRENCIES, saved) && saved !== 'USD') {
    currencySelect.value = saved;
    loadRate();
  }
});

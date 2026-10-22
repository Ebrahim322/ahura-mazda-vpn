export const DEMO_PRICE = 4128.4;

export function seededRandom(seed = 42) {
  let value = seed % 2147483647;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

export function generateDailySeries(latestPrice = DEMO_PRICE, count = 420) {
  const random = seededRandom(1729);
  const now = new Date();
  const raw = [];

  for (let index = 0; index < count; index += 1) {
    const progress = index / (count - 1);
    const trend = 3350 + progress * 760;
    const cycle = Math.sin(index / 17) * 45 + Math.sin(index / 5.8) * 15;
    const noise = (random() - 0.5) * 28;
    const close = trend + cycle + noise;
    const date = new Date(now);
    date.setDate(now.getDate() - (count - 1 - index));
    raw.push({
      date,
      timestamp: date.getTime(),
      price: close,
      open: close - (random() - 0.48) * 18,
      high: close + 8 + random() * 15,
      low: close - 8 - random() * 15,
      volume: Math.round(85000 + random() * 90000),
    });
  }

  const offset = latestPrice - raw[raw.length - 1].price;
  return raw.map((candle, index) => {
    const price = candle.price + offset;
    const previous = index ? raw[index - 1].price + offset : candle.open + offset;
    return {
      ...candle,
      price,
      open: index ? previous : candle.open + offset,
      high: Math.max(candle.high + offset, price, previous),
      low: Math.min(candle.low + offset, price, previous),
    };
  });
}

export function generateIntradaySeries(latestPrice = DEMO_PRICE, points = 96, minutes = 15, seed = 89) {
  const random = seededRandom(seed);
  const now = Date.now();
  const values = [];
  let value = latestPrice - 26;

  for (let index = 0; index < points; index += 1) {
    const wave = Math.sin(index / 8) * 1.8 + Math.sin(index / 19) * 1.1;
    value += 0.29 + wave * 0.17 + (random() - 0.5) * 3.4;
    values.push(value);
  }
  const offset = latestPrice - values[values.length - 1];

  return values.map((closeValue, index) => {
    const price = closeValue + offset;
    const previous = index ? values[index - 1] + offset : price - 1.2;
    const date = new Date(now - (points - 1 - index) * minutes * 60 * 1000);
    return {
      date,
      timestamp: date.getTime(),
      price,
      open: previous,
      high: Math.max(price, previous) + 1.2 + random() * 2.5,
      low: Math.min(price, previous) - 1.2 - random() * 2.5,
      volume: Math.round(24000 + random() * 42000),
    };
  });
}

export function getRangeSeries(daily, range, latestPrice) {
  if (range === '1D') return generateIntradaySeries(latestPrice, 96, 15, 89);
  if (range === '1W') return generateIntradaySeries(latestPrice, 84, 120, 122);
  if (range === '1M') return daily.slice(-30);
  if (range === '3M') return daily.slice(-90);
  return daily.slice(-365);
}

export const rangeLabels = {
  '1D': '۱ روز',
  '1W': '۱ هفته',
  '1M': '۱ ماه',
  '3M': '۳ ماه',
  '1Y': '۱ سال',
};

export const macroFactors = [
  {
    id: 'dxy',
    title: 'شاخص دلار آمریکا',
    symbol: 'DXY',
    value: '103.42',
    change: '-0.38%',
    impact: 'مثبت برای طلا',
    direction: 'positive',
    score: 72,
    description: 'تضعیف دلار معمولاً هزینه خرید طلا برای خریداران غیردلاری را کاهش می‌دهد.',
  },
  {
    id: 'yield',
    title: 'بازده اوراق ۱۰ ساله',
    symbol: 'US10Y',
    value: '4.18%',
    change: '-0.05',
    impact: 'مثبت برای طلا',
    direction: 'positive',
    score: 65,
    description: 'کاهش بازده اوراق، هزینه فرصت نگهداری دارایی بدون بهره مانند طلا را پایین می‌آورد.',
  },
  {
    id: 'rates',
    title: 'انتظارات نرخ بهره',
    symbol: 'FED WATCH',
    value: '2 کاهش',
    change: 'افق ۱۲ ماهه',
    impact: 'پشتیبان روند',
    direction: 'positive',
    score: 61,
    description: 'انتظار کاهش نرخ بهره می‌تواند از تقاضای بلندمدت برای طلا حمایت کند.',
  },
  {
    id: 'inflation',
    title: 'تورم آمریکا',
    symbol: 'CPI',
    value: '2.7%',
    change: '+0.1%',
    impact: 'خنثی',
    direction: 'neutral',
    score: 50,
    description: 'تورم به‌تنهایی کافی نیست؛ واکنش بانک مرکزی و نرخ بهره واقعی مهم‌تر است.',
  },
];

export const newsItems = [
  {
    id: 1,
    category: 'سیاست پولی',
    title: 'کاهش انتظارات نرخ بهره، توجه بازار را به دارایی‌های امن برگرداند',
    summary: 'در این خبر نمایشی، بازار احتمال کاهش تدریجی نرخ بهره را بیشتر ارزیابی می‌کند. برای طلا، نرخ بهره واقعی و واکنش دلار تعیین‌کننده اصلی پایداری اثر خبر خواهد بود.',
    source: 'تحلیل نمایشی طلایار',
    time: '۲۵ دقیقه پیش',
    sentiment: 'positive',
    sentimentLabel: 'مثبت',
    impact: 'پراهمیت',
  },
  {
    id: 2,
    category: 'جریان سرمایه',
    title: 'ورود سرمایه به صندوق‌های طلا برای سومین هفته متوالی',
    summary: 'تداوم ورود نقدینگی به ETFهای طلا در داده نمایشی، نشانه بهبود تقاضای سرمایه‌گذاری است. هم‌زمان باید حجم واقعی معاملات و تغییرات دلار بررسی شود.',
    source: 'داده نمایشی ETF',
    time: '۱ ساعت پیش',
    sentiment: 'positive',
    sentimentLabel: 'مثبت',
    impact: 'متوسط',
  },
  {
    id: 3,
    category: 'ارز',
    title: 'دلار پیش از انتشار آمار اشتغال در محدوده انتظار باقی ماند',
    summary: 'بی‌تغییر ماندن دلار در این سناریوی نمایشی، فشار کوتاه‌مدت روی طلا را کم می‌کند اما به‌تنهایی سیگنال ورود محسوب نمی‌شود.',
    source: 'پایش نمایشی ارز',
    time: '۲ ساعت پیش',
    sentiment: 'neutral',
    sentimentLabel: 'خنثی',
    impact: 'متوسط',
  },
  {
    id: 4,
    category: 'ریسک بازار',
    title: 'افزایش نوسان پیش از سخنرانی بانک مرکزی؛ احتیاط در معاملات کوتاه‌مدت',
    summary: 'رویدادهای کلامی می‌توانند در کوتاه‌مدت انتظارات نرخ بهره را تغییر دهند. کاهش اندازه موقعیت و رعایت حد ضرر در چنین شرایطی اهمیت بیشتری دارد.',
    source: 'رادار نمایشی ریسک',
    time: '۳ ساعت پیش',
    sentiment: 'negative',
    sentimentLabel: 'منفی',
    impact: 'پراهمیت',
  },
  {
    id: 5,
    category: 'تقاضای فیزیکی',
    title: 'تقاضای بانک‌های مرکزی همچنان پشتیبان بلندمدت بازار طلا',
    summary: 'خرید بانک‌های مرکزی معمولاً اثر آهسته و بلندمدتی دارد و نباید مستقیماً به سیگنال خرید لحظه‌ای تبدیل شود.',
    source: 'گزارش نمایشی تقاضا',
    time: '۵ ساعت پیش',
    sentiment: 'positive',
    sentimentLabel: 'مثبت',
    impact: 'بلندمدت',
  },
];

export const economicEvents = [
  { time: '۱۶:۳۰', title: 'شاخص قیمت مصرف‌کننده آمریکا', country: 'US', importance: 3, previous: '2.6%', forecast: '2.7%' },
  { time: '۱۷:۰۰', title: 'اعلام تصمیم نرخ بهره', country: 'US', importance: 3, previous: '4.25%', forecast: '4.25%' },
  { time: '۱۷:۳۰', title: 'سخنرانی رئیس بانک مرکزی', country: 'US', importance: 3, previous: '—', forecast: '—' },
  { time: 'فردا', title: 'آمار هفتگی بیکاری', country: 'US', importance: 2, previous: '228K', forecast: '224K' },
];

export const relatedMarkets = [
  { symbol: 'XAU/USD', name: 'انس جهانی طلا', price: '4,128.40', change: '+0.84%', direction: 'up' },
  { symbol: 'XAG/USD', name: 'انس جهانی نقره', price: '48.62', change: '+1.12%', direction: 'up' },
  { symbol: 'DXY', name: 'شاخص دلار', price: '103.42', change: '-0.38%', direction: 'down' },
  { symbol: 'US10Y', name: 'اوراق ۱۰ ساله', price: '4.18%', change: '-0.05', direction: 'down' },
];

export function getScenarios(analysis) {
  const price = analysis.price;
  const atrValue = Math.max(analysis.atr, price * 0.004);
  return [
    {
      id: 'bullish',
      title: 'سناریوی صعودی',
      short: 'شکست مقاومت و تثبیت',
      probability: 55,
      tone: 'positive',
      target: price + atrValue * 3,
      invalidation: price - atrValue * 1.4,
      trigger: `تثبیت بالای ${formatUsd(analysis.resistance)}`,
      action: 'ورود پلکانی پس از تأیید؛ بدون تعقیب جهش قیمت',
      reasons: ['روند میان‌مدت صعودی', 'حمایت نرخ بهره واقعی', 'بهبود جریان سرمایه'],
    },
    {
      id: 'base',
      title: 'سناریوی خنثی',
      short: 'نوسان بین حمایت و مقاومت',
      probability: 30,
      tone: 'neutral',
      target: analysis.resistance,
      invalidation: analysis.support,
      trigger: `باقی ماندن زیر ${formatUsd(analysis.resistance)}`,
      action: 'انتظار در نیمه کانال؛ بررسی واکنش قیمت در مرزها',
      reasons: ['نزدیکی به مقاومت کوتاه‌مدت', 'هم‌پوشانی سیگنال‌های خنثی', 'انتظار برای رویداد مهم'],
    },
    {
      id: 'bearish',
      title: 'سناریوی نزولی',
      short: 'از دست رفتن حمایت',
      probability: 15,
      tone: 'negative',
      target: price - atrValue * 3,
      invalidation: price + atrValue * 1.2,
      trigger: `شکست ${formatUsd(analysis.support)} با افزایش نوسان`,
      action: 'حفظ سرمایه و عدم میانگین کم‌کردن بدون تأیید',
      reasons: ['شکست ساختار کوتاه‌مدت', 'قوّت احتمالی دلار', 'افزایش بازده اوراق'],
    },
  ];
}

export function formatUsd(value, digits = 2) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatNumber(value, digits = 0) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Number.isFinite(value) ? value : 0);
}

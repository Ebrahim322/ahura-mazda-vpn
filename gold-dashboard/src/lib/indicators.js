export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export function sma(values, period, end = values.length - 1) {
  if (end < period - 1 || end >= values.length) return null;
  const window = values.slice(end - period + 1, end + 1);
  return window.reduce((sum, value) => sum + value, 0) / period;
}

export function emaSeries(values, period) {
  if (!values.length) return [];
  const multiplier = 2 / (period + 1);
  const result = [values[0]];
  for (let index = 1; index < values.length; index += 1) {
    result.push((values[index] - result[index - 1]) * multiplier + result[index - 1]);
  }
  return result;
}

export function rsi(values, period = 14) {
  if (values.length <= period) return 50;
  const changes = values.slice(1).map((value, index) => value - values[index]);
  const recent = changes.slice(-period);
  const gains = recent.reduce((sum, change) => sum + Math.max(change, 0), 0) / period;
  const losses = recent.reduce((sum, change) => sum + Math.max(-change, 0), 0) / period;
  if (losses === 0) return 100;
  const relativeStrength = gains / losses;
  return 100 - 100 / (1 + relativeStrength);
}

export function atr(candles, period = 14) {
  if (candles.length < 2) return 0;
  const ranges = candles.slice(1).map((candle, index) => {
    const previousClose = candles[index].price;
    return Math.max(
      candle.high - candle.low,
      Math.abs(candle.high - previousClose),
      Math.abs(candle.low - previousClose),
    );
  });
  const recent = ranges.slice(-period);
  return recent.reduce((sum, value) => sum + value, 0) / recent.length;
}

export function macd(values) {
  const fast = emaSeries(values, 12);
  const slow = emaSeries(values, 26);
  const line = values.map((_, index) => fast[index] - slow[index]);
  const signal = emaSeries(line, 9);
  const last = line.length - 1;
  return {
    line: line[last] || 0,
    signal: signal[last] || 0,
    histogram: (line[last] || 0) - (signal[last] || 0),
  };
}

export function stochastic(candles, period = 14) {
  const window = candles.slice(-period);
  if (!window.length) return 50;
  const highest = Math.max(...window.map((candle) => candle.high));
  const lowest = Math.min(...window.map((candle) => candle.low));
  const close = window[window.length - 1].price;
  return highest === lowest ? 50 : ((close - lowest) / (highest - lowest)) * 100;
}

export function analyzeMarket(candles) {
  const closes = candles.map((candle) => candle.price);
  const lastIndex = closes.length - 1;
  const price = closes[lastIndex];
  const ma20 = sma(closes, 20) || price;
  const ma50 = sma(closes, 50) || price;
  const ma200 = sma(closes, 200) || price;
  const currentRsi = rsi(closes);
  const currentMacd = macd(closes);
  const currentAtr = atr(candles);
  const momentum = price - (closes[lastIndex - 20] || closes[0]);
  const stoch = stochastic(candles);
  const recent = candles.slice(-20);
  const support = Math.min(...recent.map((candle) => candle.low));
  const resistance = Math.max(...recent.map((candle) => candle.high));

  let technicalScore = 50;
  technicalScore += price > ma20 ? 7 : -7;
  technicalScore += ma20 > ma50 ? 8 : -8;
  technicalScore += ma50 > ma200 ? 6 : -6;
  technicalScore += currentMacd.line > currentMacd.signal ? 7 : -7;
  technicalScore += momentum > 0 ? 6 : -6;
  if (currentRsi >= 50 && currentRsi <= 68) technicalScore += 7;
  if (currentRsi > 76) technicalScore -= 9;
  if (currentRsi < 30) technicalScore += 3;
  if (currentRsi < 45) technicalScore -= 4;
  technicalScore = clamp(technicalScore, 8, 92);

  // These non-technical inputs are illustrative until a live macro/news provider is connected.
  const macroScore = 63;
  const sentimentScore = 66;
  const riskScore = 58;
  const overallScore = Math.round(
    technicalScore * 0.5 + macroScore * 0.25 + sentimentScore * 0.15 + riskScore * 0.1,
  );

  let signal = 'انتظار و رصد';
  let tone = 'neutral';
  if (overallScore >= 72) {
    signal = 'خرید پلکانی';
    tone = 'positive';
  } else if (overallScore >= 58) {
    signal = 'تمایل به خرید';
    tone = 'positive';
  } else if (overallScore < 32) {
    signal = 'کاهش ریسک';
    tone = 'negative';
  } else if (overallScore < 45) {
    signal = 'تمایل به فروش';
    tone = 'negative';
  }

  return {
    price,
    ma20,
    ma50,
    ma200,
    rsi: currentRsi,
    macd: currentMacd,
    atr: currentAtr,
    momentum,
    stochastic: stoch,
    support,
    resistance,
    technicalScore: Math.round(technicalScore),
    macroScore,
    sentimentScore,
    riskScore,
    overallScore,
    signal,
    tone,
    stop: price - currentAtr * 1.5,
    target: price + currentAtr * 2.4,
  };
}

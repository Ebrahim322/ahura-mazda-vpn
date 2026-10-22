import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeMarket, atr, macd, rsi, sma } from './indicators.js';
import { DEMO_PRICE, generateDailySeries, getRangeSeries, getScenarios } from '../data/market.js';

test('SMA calculates the requested trailing window', () => {
  assert.equal(sma([1, 2, 3, 4, 5], 3), 4);
  assert.equal(sma([1, 2], 3), null);
});

test('RSI reaches its limits for one-direction series', () => {
  assert.equal(rsi(Array.from({ length: 20 }, (_, index) => index + 1)), 100);
  assert.equal(rsi(Array.from({ length: 20 }, (_, index) => 20 - index)), 0);
});

test('generated candles are chronological and end at the selected price', () => {
  const candles = generateDailySeries(DEMO_PRICE);
  assert.equal(candles.length, 420);
  assert.equal(candles.at(-1).price, DEMO_PRICE);
  assert.ok(candles.every((candle, index) => index === 0 || candle.timestamp > candles[index - 1].timestamp));
  assert.ok(candles.every((candle) => candle.high >= candle.price && candle.low <= candle.price));
});

test('manual price changes shift the full model consistently', () => {
  const manualPrice = 3900;
  const candles = generateDailySeries(manualPrice);
  const analysis = analyzeMarket(candles);
  assert.equal(analysis.price, manualPrice);
  assert.equal(candles.at(-1).price, manualPrice);
  assert.ok(analysis.atr > 0);
  assert.ok(analysis.stop < analysis.price);
  assert.ok(analysis.target > analysis.price);
});

test('analysis outputs bounded scores and coherent indicators', () => {
  const candles = generateDailySeries();
  const analysis = analyzeMarket(candles);
  for (const score of [analysis.technicalScore, analysis.overallScore, analysis.macroScore, analysis.sentimentScore]) {
    assert.ok(score >= 0 && score <= 100);
  }
  assert.ok(analysis.rsi >= 0 && analysis.rsi <= 100);
  assert.ok(analysis.support < analysis.resistance);
  assert.equal(analysis.macd.line > analysis.macd.signal, analysis.macd.histogram > 0);
  assert.ok(atr(candles) > 0);
  assert.ok(Number.isFinite(macd(candles.map((candle) => candle.price)).histogram));
});

test('all chart ranges produce non-empty, correctly ordered data', () => {
  const candles = generateDailySeries();
  for (const range of ['1D', '1W', '1M', '3M', '1Y']) {
    const data = getRangeSeries(candles, range, DEMO_PRICE);
    assert.ok(data.length > 1);
    assert.equal(data.at(-1).price, DEMO_PRICE);
    assert.ok(data.every((point, index) => index === 0 || point.timestamp > data[index - 1].timestamp));
  }
});

test('scenario probabilities total 100 and every scenario has risk levels', () => {
  const analysis = analyzeMarket(generateDailySeries());
  const scenarios = getScenarios(analysis);
  assert.equal(scenarios.reduce((sum, scenario) => sum + scenario.probability, 0), 100);
  assert.ok(scenarios.every((scenario) => Number.isFinite(scenario.target) && Number.isFinite(scenario.invalidation)));
});

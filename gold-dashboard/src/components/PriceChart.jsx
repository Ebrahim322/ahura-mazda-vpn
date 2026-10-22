import { useId, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Maximize2 } from 'lucide-react';
import { formatUsd, getRangeSeries, rangeLabels } from '../data/market';
import { sma } from '../lib/indicators';
import { Badge } from './UI';

function ChartTooltip({ active, payload, range }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  const date = new Date(point.timestamp);
  const label = range === '1D' || range === '1W'
    ? new Intl.DateTimeFormat('fa-IR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date)
    : new Intl.DateTimeFormat('fa-IR', { month: 'long', day: 'numeric', year: 'numeric' }).format(date);
  return (
    <div className="chart-tooltip">
      <span>{label}</span>
      <strong><bdi>${formatUsd(point.price)}</bdi></strong>
      <small>داده نمایشی · دلار / انس</small>
    </div>
  );
}

export default function PriceChart({ daily, currentPrice, analysis, extended = false, initialRange = '1M' }) {
  const [range, setRange] = useState(initialRange);
  const [showAverage, setShowAverage] = useState(extended);
  const gradientId = useId().replaceAll(':', '');
  const data = useMemo(() => {
    const series = getRangeSeries(daily, range, currentPrice);
    const closes = series.map((item) => item.price);
    return series.map((item, index) => ({
      ...item,
      ma20: showAverage ? sma(closes, 20, index) : null,
      ma50: showAverage && extended ? sma(closes, 50, index) : null,
    }));
  }, [daily, range, currentPrice, showAverage, extended]);

  const first = data[0]?.price || currentPrice;
  const last = data[data.length - 1]?.price || currentPrice;
  const change = ((last - first) / first) * 100;
  const high = Math.max(...data.map((item) => item.high));
  const low = Math.min(...data.map((item) => item.low));
  const isIntraday = range === '1D' || range === '1W';

  const xFormatter = (timestamp) => {
    const date = new Date(timestamp);
    if (range === '1D') return new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit' }).format(date);
    if (range === '1W') return new Intl.DateTimeFormat('fa-IR', { weekday: 'short' }).format(date);
    return new Intl.DateTimeFormat('fa-IR', { month: 'short', day: 'numeric' }).format(date);
  };

  return (
    <div className={`price-chart-component ${extended ? 'price-chart-extended' : ''}`}>
      <div className="chart-toolbar">
        <div className="range-selector" aria-label="بازه نمودار">
          {Object.entries(rangeLabels).map(([key, label]) => (
            <button key={key} type="button" className={range === key ? 'active' : ''} onClick={() => setRange(key)}>{label}</button>
          ))}
        </div>
        <div className="chart-tools">
          {extended && (
            <button type="button" className={`average-toggle ${showAverage ? 'active' : ''}`} onClick={() => setShowAverage((value) => !value)}>
              <i /> میانگین‌های متحرک
            </button>
          )}
          <span className="chart-type"><Maximize2 size={15} /></span>
        </div>
      </div>
      <div className="chart-legend">
        <span><i className="legend-gold" /> قیمت انس طلا</span>
        {showAverage && <span><i className="legend-blue" /> MA 20</span>}
        {showAverage && extended && <span><i className="legend-purple" /> MA 50</span>}
        <Badge tone={change >= 0 ? 'positive' : 'negative'}><bdi>{change >= 0 ? '+' : ''}{change.toFixed(2)}%</bdi> در این بازه</Badge>
      </div>
      <div className="main-chart" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 12, right: 4, left: 4, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d8b365" stopOpacity={0.28} />
                <stop offset="85%" stopColor="#d8b365" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#252c34" strokeDasharray="3 5" vertical={false} />
            <XAxis dataKey="timestamp" tickFormatter={xFormatter} tick={{ fill: '#76818f', fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={45} dy={10} />
            <YAxis
              domain={['dataMin - 8', 'dataMax + 8']}
              orientation="right"
              tick={{ fill: '#76818f', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => formatUsd(value, 0)}
              width={54}
            />
            <Tooltip content={<ChartTooltip range={range} />} cursor={{ stroke: '#68717e', strokeDasharray: '4 4' }} />
            {extended && analysis && (
              <>
                <ReferenceLine y={analysis.resistance} stroke="#b55c61" strokeDasharray="5 5" strokeOpacity={0.6} />
                <ReferenceLine y={analysis.support} stroke="#3c9e7d" strokeDasharray="5 5" strokeOpacity={0.6} />
              </>
            )}
            <Area type="monotone" dataKey="price" stroke="#dfba6b" strokeWidth={2.3} fill={`url(#${gradientId})`} activeDot={{ r: 5, fill: '#dfba6b', stroke: '#10151c', strokeWidth: 3 }} animationDuration={550} />
            {showAverage && <Line type="monotone" dataKey="ma20" stroke="#68a6c8" strokeWidth={1.4} dot={false} connectNulls animationDuration={400} />}
            {showAverage && extended && <Line type="monotone" dataKey="ma50" stroke="#9c83c8" strokeWidth={1.4} dot={false} connectNulls animationDuration={400} />}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="chart-stats">
        <div><span>باز شدن بازه</span><strong><bdi>${formatUsd(first)}</bdi></strong></div>
        <div><span>بیشترین قیمت</span><strong><bdi>${formatUsd(high)}</bdi></strong></div>
        <div><span>کمترین قیمت</span><strong><bdi>${formatUsd(low)}</bdi></strong></div>
        <div><span>تغییر قیمت</span><strong className={last - first >= 0 ? 'text-positive' : 'text-negative'}><bdi>{last - first >= 0 ? '+' : ''}${formatUsd(last - first)}</bdi></strong></div>
      </div>
      {isIntraday && <div className="chart-footnote">نمودار درون‌روز نیز با داده مصنوعی ساخته شده و برای اتصال به منبع واقعی آماده است.</div>}
    </div>
  );
}

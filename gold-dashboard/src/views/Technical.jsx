import {
  Activity,
  ArrowDownLeft,
  ArrowUpLeft,
  BarChart3,
  CheckCircle2,
  Crosshair,
  Gauge,
  LineChart as LineChartIcon,
  Minus,
  MoveUpRight,
  ShieldAlert,
  Waves,
} from 'lucide-react';
import PriceChart from '../components/PriceChart';
import { Badge, Card, CardHeader, ProgressBar } from '../components/UI';
import { formatUsd } from '../data/market';

function TechnicalStat({ icon: Icon, name, value, label, tone = 'neutral', meter }) {
  return (
    <Card className="technical-stat-card">
      <div className="technical-stat-head"><span><Icon size={18} /></span><h3>{name}</h3><Badge tone={tone}>{label}</Badge></div>
      <strong><bdi>{value}</bdi></strong>
      {meter !== undefined && <div className="indicator-meter"><span className="meter-zone zone-1" /><span className="meter-zone zone-2" /><span className="meter-zone zone-3" /><i style={{ right: `${Math.min(98, Math.max(2, meter))}%` }} /></div>}
    </Card>
  );
}

export default function Technical({ daily, analysis, currentPrice }) {
  const averages = [
    { name: 'میانگین ساده ۲۰', short: 'SMA 20', value: analysis.ma20, horizon: 'کوتاه‌مدت' },
    { name: 'میانگین ساده ۵۰', short: 'SMA 50', value: analysis.ma50, horizon: 'میان‌مدت' },
    { name: 'میانگین ساده ۲۰۰', short: 'SMA 200', value: analysis.ma200, horizon: 'بلندمدت' },
  ];
  const checkItems = [
    { label: 'قیمت بالای میانگین ۲۰ روزه', pass: currentPrice > analysis.ma20 },
    { label: 'MACD بالای خط سیگنال', pass: analysis.macd.line > analysis.macd.signal },
    { label: 'RSI خارج از ناحیه اشباع خرید', pass: analysis.rsi < 70 },
    { label: 'ساختار بلندمدت بالای SMA 200', pass: currentPrice > analysis.ma200 },
  ];
  const passed = checkItems.filter((item) => item.pass).length;

  return (
    <div className="view technical-view">
      <div className="view-intro">
        <div><span className="view-intro-icon"><LineChartIcon size={22} /></span><div><h2>رفتار قیمت، بدون حدس و شلوغی</h2><p>روند، مومنتوم، نوسان و سطوح معتبر را در یک چارچوب بررسی کنید.</p></div></div>
        <Badge tone="neutral">تایم‌فریم پایه: روزانه</Badge>
      </div>

      <div className="technical-stats-grid">
        <TechnicalStat icon={Gauge} name="RSI (14)" value={analysis.rsi.toFixed(1)} label={analysis.rsi > 70 ? 'اشباع خرید' : analysis.rsi < 30 ? 'اشباع فروش' : 'خنثی'} tone={analysis.rsi > 70 ? 'negative' : 'neutral'} meter={analysis.rsi} />
        <TechnicalStat icon={Activity} name="MACD (12,26,9)" value={`${analysis.macd.histogram >= 0 ? '+' : ''}${analysis.macd.histogram.toFixed(2)}`} label={analysis.macd.histogram >= 0 ? 'مومنتوم مثبت' : 'مومنتوم منفی'} tone={analysis.macd.histogram >= 0 ? 'positive' : 'negative'} />
        <TechnicalStat icon={Waves} name="ATR (14)" value={`$${formatUsd(analysis.atr)}`} label={`${((analysis.atr / currentPrice) * 100).toFixed(2)}٪ نوسان`} />
        <TechnicalStat icon={MoveUpRight} name="Stochastic (14)" value={analysis.stochastic.toFixed(1)} label={analysis.stochastic > 80 ? 'اشباع خرید' : analysis.stochastic < 20 ? 'اشباع فروش' : 'مثبت'} tone={analysis.stochastic > 80 ? 'negative' : 'positive'} meter={analysis.stochastic} />
      </div>

      <div className="technical-main-grid">
        <Card className="technical-chart-card">
          <CardHeader title="نمودار قیمت و میانگین‌های متحرک" subtitle="برای مقایسه روندها، نمایش MA20 و MA50 را تغییر دهید" icon={BarChart3} />
          <PriceChart daily={daily} currentPrice={currentPrice} analysis={analysis} extended initialRange="3M" />
        </Card>
        <div className="technical-side-stack">
          <Card className="trend-score-card">
            <CardHeader title="قدرت روند" subtitle="ترکیب چهار تأیید اصلی" icon={Crosshair} />
            <div className="trend-score-value"><strong><bdi>{analysis.technicalScore}</bdi></strong><span>/ 100</span><Badge tone={analysis.technicalScore >= 58 ? 'positive' : 'neutral'}>{analysis.technicalScore >= 58 ? 'صعودی' : 'خنثی'}</Badge></div>
            <ProgressBar value={analysis.technicalScore} tone={analysis.technicalScore >= 58 ? 'green' : 'gold'} />
            <div className="trend-horizons">
              <div><span>کوتاه‌مدت</span><Badge tone={currentPrice > analysis.ma20 ? 'positive' : 'negative'}>{currentPrice > analysis.ma20 ? 'صعودی' : 'نزولی'}</Badge></div>
              <div><span>میان‌مدت</span><Badge tone={analysis.ma20 > analysis.ma50 ? 'positive' : 'negative'}>{analysis.ma20 > analysis.ma50 ? 'صعودی' : 'نزولی'}</Badge></div>
              <div><span>بلندمدت</span><Badge tone={analysis.ma50 > analysis.ma200 ? 'positive' : 'negative'}>{analysis.ma50 > analysis.ma200 ? 'صعودی' : 'نزولی'}</Badge></div>
            </div>
          </Card>
          <Card className="confirmation-card">
            <CardHeader title="چک‌لیست تأیید روند" subtitle={`${passed.toLocaleString('fa-IR')} تأیید از ${checkItems.length.toLocaleString('fa-IR')}`} />
            <div className="confirmation-list">
              {checkItems.map((item) => (
                <div key={item.label} className={item.pass ? 'confirmed' : 'not-confirmed'}>
                  {item.pass ? <CheckCircle2 size={17} /> : <Minus size={17} />}<span>{item.label}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <div className="technical-bottom-grid">
        <Card>
          <CardHeader title="میانگین‌های متحرک" subtitle="فاصله قیمت از هر میانگین و جهت آن" icon={LineChartIcon} />
          <div className="data-table-wrap">
            <table className="data-table">
              <thead><tr><th>اندیکاتور</th><th>افق</th><th>مقدار</th><th>فاصله از قیمت</th><th>وضعیت</th></tr></thead>
              <tbody>
                {averages.map((average) => {
                  const above = currentPrice > average.value;
                  const distance = ((currentPrice - average.value) / average.value) * 100;
                  return (
                    <tr key={average.short}>
                      <td><strong>{average.name}</strong><small><bdi>{average.short}</bdi></small></td>
                      <td>{average.horizon}</td>
                      <td><bdi>${formatUsd(average.value)}</bdi></td>
                      <td className={above ? 'text-positive' : 'text-negative'}><bdi>{above ? '+' : ''}{distance.toFixed(2)}%</bdi></td>
                      <td><Badge tone={above ? 'positive' : 'negative'}>{above ? <ArrowUpLeft size={13} /> : <ArrowDownLeft size={13} />}{above ? 'قیمت بالاتر' : 'قیمت پایین‌تر'}</Badge></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
        <Card className="volatility-card">
          <CardHeader title="چارچوب نوسان و حد ضرر" subtitle="حد ضرر باید با ساختار بازار هماهنگ باشد" icon={ShieldAlert} />
          <div className="atr-visual">
            <div className="atr-line"><span>حد بالای نوسان</span><bdi>${formatUsd(currentPrice + analysis.atr)}</bdi></div>
            <div className="atr-current"><span>قیمت فعلی مدل</span><strong><bdi>${formatUsd(currentPrice)}</bdi></strong></div>
            <div className="atr-line"><span>حد پایین نوسان</span><bdi>${formatUsd(currentPrice - analysis.atr)}</bdi></div>
          </div>
          <div className="volatility-note"><ShieldAlert size={17} /><p>با ATR فعلی، حد ضرر خیلی نزدیک به قیمت ممکن است با نوسان عادی فعال شود. فاصله پیشنهادی مدل: <bdi>1.5 × ATR</bdi>.</p></div>
        </Card>
      </div>
    </div>
  );
}

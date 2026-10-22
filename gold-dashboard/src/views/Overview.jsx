import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpLeft,
  BarChart3,
  ChevronLeft,
  CircleDollarSign,
  Gauge,
  Globe2,
  Landmark,
  Newspaper,
  Scale,
  Star,
  TrendingUp,
  Waypoints,
  Zap,
} from 'lucide-react';
import PriceChart from '../components/PriceChart';
import SignalCard from '../components/SignalCard';
import { Badge, Card, CardHeader, DemoNotice, ProgressBar, Sparkline, TextButton } from '../components/UI';
import { formatUsd, getScenarios, macroFactors, newsItems } from '../data/market';

function MetricCard({ icon: Icon, title, value, change, subtitle, tone = 'gold', children }) {
  return (
    <Card className="metric-card">
      <div className="metric-card-top">
        <span className={`metric-icon metric-${tone}`}><Icon size={19} /></span>
        <span className="metric-title">{title}</span>
        {change && <Badge tone={tone === 'red' ? 'negative' : tone === 'green' ? 'positive' : 'neutral'}>{change}</Badge>}
      </div>
      <div className="metric-value"><bdi>{value}</bdi></div>
      <div className="metric-bottom"><span>{subtitle}</span>{children}</div>
    </Card>
  );
}

export default function Overview({ daily, analysis, currentPrice, onNavigate, onSelectNews, onSignalDetails, onToast }) {
  const [watched, setWatched] = useState(true);
  const scenarios = getScenarios(analysis);
  const previousClose = daily[daily.length - 2]?.price || currentPrice;
  const dayChange = ((currentPrice - previousClose) / previousClose) * 100;
  const dayDifference = currentPrice - previousClose;
  const sparkValues = daily.slice(-20).map((item) => item.price);

  const toggleWatch = () => {
    setWatched((value) => !value);
    onToast(watched ? 'طلا از فهرست دنبال‌شده‌ها حذف شد' : 'طلا به فهرست دنبال‌شده‌ها اضافه شد');
  };

  return (
    <div className="view overview-view">
      <DemoNotice />
      <div className="overview-hero-grid">
        <Card className="market-chart-card">
          <div className="instrument-header">
            <div className="instrument-title">
              <span className="gold-symbol">Au</span>
              <div>
                <div className="instrument-name-row">
                  <h2>انس جهانی طلا</h2>
                  <button className={`watch-button ${watched ? 'watched' : ''}`} type="button" onClick={toggleWatch} aria-label="دنبال کردن طلا"><Star size={17} fill={watched ? 'currentColor' : 'none'} /></button>
                </div>
                <span>XAU/USD · Spot Gold · دلار آمریکا</span>
              </div>
            </div>
            <div className="instrument-price">
              <strong><bdi>${formatUsd(currentPrice)}</bdi></strong>
              <div className={dayChange >= 0 ? 'text-positive' : 'text-negative'}>
                {dayChange >= 0 ? <ArrowUpLeft size={17} /> : <ArrowDownLeft size={17} />}
                <bdi>{dayChange >= 0 ? '+' : ''}{dayChange.toFixed(2)}%</bdi>
                <bdi>({dayDifference >= 0 ? '+' : ''}{formatUsd(dayDifference)})</bdi>
                <span>در روز نمایشی</span>
              </div>
            </div>
          </div>
          <PriceChart daily={daily} currentPrice={currentPrice} analysis={analysis} />
        </Card>
        <SignalCard analysis={analysis} onDetails={onSignalDetails} onBuildPlan={() => onNavigate('risk')} />
      </div>

      <div className="metrics-grid">
        <MetricCard icon={Gauge} title="RSI · ۱۴ روزه" value={analysis.rsi.toFixed(1)} change={analysis.rsi > 70 ? 'اشباع خرید' : analysis.rsi < 30 ? 'اشباع فروش' : 'خنثی'} subtitle="مومنتوم بدون اشباع">
          <Sparkline values={[45, 48, 46, 53, 51, 57, analysis.rsi]} tone="green" width={70} />
        </MetricCard>
        <MetricCard icon={TrendingUp} title="MACD" value={`${analysis.macd.line >= 0 ? '+' : ''}${analysis.macd.line.toFixed(2)}`} change={analysis.macd.histogram >= 0 ? 'مثبت' : 'منفی'} tone={analysis.macd.histogram >= 0 ? 'green' : 'red'} subtitle={analysis.macd.line > analysis.macd.signal ? 'بالای خط سیگنال' : 'زیر خط سیگنال'}>
          <Sparkline values={[4, 6, 5, 8, 7, 10, Math.abs(analysis.macd.line)]} tone={analysis.macd.histogram >= 0 ? 'green' : 'red'} width={70} />
        </MetricCard>
        <MetricCard icon={CircleDollarSign} title="شاخص دلار · DXY" value={macroFactors[0].value} change={macroFactors[0].change} tone="green" subtitle="تأثیر کنونی: حمایت‌کننده">
          <Sparkline values={[105, 104.7, 104.9, 104.2, 104.4, 103.8, 103.42]} tone="red" width={70} />
        </MetricCard>
        <MetricCard icon={Zap} title="احساسات بازار" value={`${analysis.sentimentScore}/100`} change="تمایل به ریسک" subtitle="ترکیب جریان خبر و معاملات">
          <div className="mini-sentiment"><span style={{ width: `${analysis.sentimentScore}%` }} /></div>
        </MetricCard>
      </div>

      <div className="overview-middle-grid">
        <Card className="factors-card">
          <CardHeader title="نقشه عوامل مؤثر بر طلا" subtitle="امتیاز ۰ تا ۱۰۰؛ هر عامل به‌تنهایی سیگنال نیست" icon={Scale} action={<TextButton onClick={() => onNavigate('fundamental')}>تحلیل کامل</TextButton>} />
          <div className="factor-list">
            {[
              { label: 'روند و مومنتوم قیمت', score: analysis.technicalScore, note: analysis.technicalScore >= 58 ? 'حمایت‌کننده' : 'نوسانی', tone: 'gold' },
              { label: 'دلار و نرخ بهره واقعی', score: 68, note: 'حمایت‌کننده', tone: 'green' },
              { label: 'جریان سرمایه و ETFها', score: 71, note: 'ورود نقدینگی', tone: 'green' },
              { label: 'ریسک ژئوپلیتیک', score: 58, note: 'تأثیر متوسط', tone: 'gold' },
              { label: 'تقاضای فیزیکی', score: 52, note: 'خنثی', tone: 'muted' },
            ].map((factor) => (
              <div className="factor-row" key={factor.label}>
                <div className="factor-row-head"><span>{factor.label}</span><div><small>{factor.note}</small><bdi>{factor.score}</bdi></div></div>
                <ProgressBar value={factor.score} tone={factor.tone} />
              </div>
            ))}
          </div>
          <div className="factor-insight"><Landmark size={17} /><p><strong>مهم‌ترین محرک این لحظه:</strong> کاهش هم‌زمان دلار و بازده اوراق، در داده نمایشی، بیشترین سهم مثبت را دارد.</p></div>
        </Card>

        <Card className="scenario-preview-card">
          <CardHeader title="سناریوهای پیش رو" subtitle="احتمال‌های فرضی، نه پیش‌بینی قطعی" icon={Waypoints} />
          <div className="scenario-preview-list">
            {scenarios.map((scenario) => (
              <button type="button" key={scenario.id} className="scenario-preview-row" onClick={() => onNavigate('scenarios')}>
                <span className={`scenario-dot scenario-${scenario.tone}`} />
                <div className="scenario-preview-copy">
                  <strong>{scenario.title}</strong>
                  <span>{scenario.short}</span>
                  <ProgressBar value={scenario.probability} tone={scenario.tone === 'positive' ? 'green' : scenario.tone === 'negative' ? 'red' : 'gold'} />
                </div>
                <div className="scenario-probability"><bdi>{scenario.probability.toLocaleString('fa-IR')}٪</bdi><ChevronLeft size={16} /></div>
              </button>
            ))}
          </div>
          <button className="scenario-main-button" type="button" onClick={() => onNavigate('scenarios')}>بررسی محرک و نقطه ابطال هر سناریو <ArrowLeft size={16} /></button>
        </Card>
      </div>

      <div className="overview-bottom-grid">
        <Card className="news-preview-card">
          <CardHeader title="نبض اخبار و رویدادها" subtitle="گزیده محتوای نمایشی و تحلیل اثر آن بر طلا" icon={Newspaper} action={<TextButton onClick={() => onNavigate('news')}>همه اخبار</TextButton>} />
          <div className="news-preview-list">
            {newsItems.slice(0, 3).map((news) => (
              <button type="button" className="news-preview-row" key={news.id} onClick={() => onSelectNews(news)}>
                <div className={`news-sentiment-icon news-${news.sentiment}`}>
                  {news.sentiment === 'positive' ? <ArrowUpLeft size={19} /> : news.sentiment === 'negative' ? <ArrowDownLeft size={19} /> : <BarChart3 size={19} />}
                </div>
                <div className="news-preview-copy">
                  <div><Badge tone={news.sentiment === 'positive' ? 'positive' : news.sentiment === 'negative' ? 'negative' : 'neutral'}>{news.sentimentLabel}</Badge><span>{news.category}</span></div>
                  <h3>{news.title}</h3>
                  <small>{news.source} · {news.time}</small>
                </div>
                <ChevronLeft size={18} className="news-chevron" />
              </button>
            ))}
          </div>
        </Card>

        <Card className="levels-card">
          <CardHeader title="نقشه حمایت و مقاومت" subtitle="بر مبنای نوسان ۲۰ روز اخیر" icon={Globe2} />
          <div className="price-ladder">
            {[
              { label: 'R2', name: 'مقاومت دوم', value: analysis.resistance + analysis.atr, type: 'resistance' },
              { label: 'R1', name: 'مقاومت اصلی', value: analysis.resistance, type: 'resistance' },
              { label: 'NOW', name: 'قیمت فعلی مدل', value: currentPrice, type: 'current' },
              { label: 'S1', name: 'حمایت اصلی', value: analysis.support, type: 'support' },
              { label: 'S2', name: 'حمایت دوم', value: analysis.support - analysis.atr, type: 'support' },
            ].map((level) => (
              <div className={`ladder-row ladder-${level.type}`} key={level.label}>
                <span className="ladder-label"><bdi>{level.label}</bdi></span>
                <div><strong>{level.name}</strong><i /></div>
                <bdi className="ladder-value">${formatUsd(level.value, 0)}</bdi>
              </div>
            ))}
          </div>
          <p className="levels-note">فاصله سطوح با ATR تطبیق داده می‌شود؛ شکست سطح بدون تثبیت، تأیید کافی نیست.</p>
        </Card>
      </div>
    </div>
  );
}

import { ArrowLeft, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { formatUsd } from '../data/market';
import { Badge, Card, ScoreGauge } from './UI';

export default function SignalCard({ analysis, onDetails, onBuildPlan }) {
  const isPositive = analysis.tone === 'positive';
  return (
    <Card className="signal-card">
      <div className="signal-card-glow" />
      <div className="signal-topline">
        <span><Sparkles size={16} /> جمع‌بندی الگوریتم</span>
        <Badge tone="neutral" dot>۱۰ دقیقه پیش</Badge>
      </div>
      <ScoreGauge score={analysis.overallScore} />
      <div className="signal-verdict">
        <Badge tone={isPositive ? 'positive' : analysis.tone === 'negative' ? 'negative' : 'neutral'}>
          <TrendingUp size={14} /> {isPositive ? 'تمایل صعودی' : analysis.tone === 'negative' ? 'تمایل نزولی' : 'بازار خنثی'}
        </Badge>
        <h2>{analysis.signal}</h2>
        <p>ترکیب روند، مومنتوم، اقتصاد کلان و احساسات بازار</p>
      </div>
      <div className="signal-levels">
        <div>
          <span>ناحیه بررسی ورود</span>
          <strong><bdi>${formatUsd(analysis.price - analysis.atr * 0.25, 0)} – ${formatUsd(analysis.price + analysis.atr * 0.2, 0)}</bdi></strong>
        </div>
        <div>
          <span>ابطال سناریو</span>
          <strong className="text-negative"><bdi>${formatUsd(analysis.stop, 0)}</bdi></strong>
        </div>
        <div>
          <span>هدف اول مدل</span>
          <strong className="text-positive"><bdi>${formatUsd(analysis.target, 0)}</bdi></strong>
        </div>
      </div>
      <div className="signal-risk"><ShieldCheck size={16} /><span>ریسک پیشنهادی هر معامله: <strong>حداکثر ۱٪ سرمایه</strong></span></div>
      <div className="signal-actions">
        <button type="button" className="primary-button" onClick={onBuildPlan}>ساخت برنامه معامله <ArrowLeft size={17} /></button>
        <button type="button" className="secondary-button" onClick={onDetails}>دلیل این سیگنال</button>
      </div>
      <small className="signal-disclaimer">این خروجی یک سیگنال آموزشی الگوریتمی است، نه توصیه شخصی سرمایه‌گذاری.</small>
    </Card>
  );
}

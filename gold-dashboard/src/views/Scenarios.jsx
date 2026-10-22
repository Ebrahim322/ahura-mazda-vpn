import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpLeft,
  Check,
  CircleAlert,
  Crosshair,
  Flag,
  GitBranch,
  Minus,
  ShieldX,
  Target,
  Waypoints,
} from 'lucide-react';
import { Badge, Card, CardHeader, ProgressBar } from '../components/UI';
import { formatUsd, getScenarios } from '../data/market';

export default function Scenarios({ analysis, onNavigate }) {
  const scenarios = useMemo(() => getScenarios(analysis), [analysis]);
  const [selectedId, setSelectedId] = useState('bullish');
  const selected = scenarios.find((scenario) => scenario.id === selectedId);
  const range = Math.max(Math.abs(selected.target - analysis.price), Math.abs(selected.invalidation - analysis.price));
  const targetPosition = 50 - ((selected.target - analysis.price) / (range * 1.25)) * 50;
  const stopPosition = 50 - ((selected.invalidation - analysis.price) / (range * 1.25)) * 50;

  return (
    <div className="view scenarios-view">
      <div className="view-intro">
        <div><span className="view-intro-icon"><Waypoints size={22} /></span><div><h2>به‌جای یک پیش‌بینی، سه برنامه داشته باشید</h2><p>برای هر مسیر بازار، محرک ورود و نقطه‌ای که ایده را باطل می‌کند مشخص کنید.</p></div></div>
        <Badge tone="neutral">احتمال‌ها فرضی و آموزشی‌اند</Badge>
      </div>

      <div className="scenario-cards-grid">
        {scenarios.map((scenario) => (
          <button type="button" key={scenario.id} className={`scenario-card scenario-card-${scenario.tone} ${selectedId === scenario.id ? 'selected' : ''}`} onClick={() => setSelectedId(scenario.id)}>
            <div className="scenario-card-head">
              <span className="scenario-card-icon">{scenario.tone === 'positive' ? <ArrowUpLeft size={21} /> : scenario.tone === 'negative' ? <ArrowDownLeft size={21} /> : <Minus size={21} />}</span>
              <Badge tone={scenario.tone}>{scenario.probability.toLocaleString('fa-IR')}٪ احتمال مدل</Badge>
              {selectedId === scenario.id && <span className="scenario-selected-check"><Check size={14} /></span>}
            </div>
            <h2>{scenario.title}</h2>
            <p>{scenario.short}</p>
            <ProgressBar value={scenario.probability} tone={scenario.tone === 'positive' ? 'green' : scenario.tone === 'negative' ? 'red' : 'gold'} />
            <div className="scenario-card-footer"><span>هدف مدل</span><strong><bdi>${formatUsd(scenario.target, 0)}</bdi></strong></div>
          </button>
        ))}
      </div>

      <div className="scenario-detail-grid">
        <Card className={`scenario-detail-card detail-${selected.tone}`}>
          <div className="scenario-detail-header">
            <div><Badge tone={selected.tone}>سناریوی فعال</Badge><h2>{selected.title}</h2><p>{selected.action}</p></div>
            <div className="scenario-big-probability"><strong><bdi>{selected.probability}</bdi></strong><span>احتمال از ۱۰۰</span></div>
          </div>
          <div className="scenario-trigger-grid">
            <div><span className="trigger-icon"><GitBranch size={19} /></span><div><small>محرک / شرط فعال‌سازی</small><strong>{selected.trigger}</strong></div></div>
            <div><span className="trigger-icon target"><Target size={19} /></span><div><small>هدف قیمتی مدل</small><strong><bdi>${formatUsd(selected.target)}</bdi></strong></div></div>
            <div><span className="trigger-icon stop"><ShieldX size={19} /></span><div><small>نقطه ابطال ایده</small><strong><bdi>${formatUsd(selected.invalidation)}</bdi></strong></div></div>
          </div>
          <div className="scenario-price-map">
            <div className="price-map-head"><span>نقشه قیمت سناریو</span><small>فاصله‌ها مقیاس تقریبی دارند</small></div>
            <div className="price-map-track">
              <span className="map-marker map-target" style={{ right: `${Math.min(96, Math.max(4, targetPosition))}%` }}><i /><b>هدف</b><bdi>${formatUsd(selected.target, 0)}</bdi></span>
              <span className="map-marker map-current" style={{ right: '50%' }}><i /><b>قیمت فعلی</b><bdi>${formatUsd(analysis.price, 0)}</bdi></span>
              <span className="map-marker map-stop" style={{ right: `${Math.min(96, Math.max(4, stopPosition))}%` }}><i /><b>ابطال</b><bdi>${formatUsd(selected.invalidation, 0)}</bdi></span>
            </div>
          </div>
          <div className="scenario-detail-actions"><button type="button" className="primary-button" onClick={() => onNavigate('risk')}>محاسبه اندازه موقعیت <ArrowLeft size={17} /></button><span><CircleAlert size={15} /> پیش از ورود، تأیید قیمت و حد ضرر الزامی است.</span></div>
        </Card>

        <Card className="scenario-reasons-card">
          <CardHeader title="منطق این سناریو" subtitle="دلایل اصلی و مواردی که باید پایش شوند" icon={Crosshair} />
          <div className="scenario-reasons-list">
            {selected.reasons.map((reason, index) => <div key={reason}><span>{(index + 1).toLocaleString('fa-IR')}</span><p>{reason}</p></div>)}
          </div>
          <div className="scenario-monitor-box">
            <Flag size={18} />
            <div><strong>نشانه تغییر مسیر</strong><p>اگر محرک سناریو اتفاق نیفتاد یا قیمت به نقطه ابطال رسید، به احتمال عددی تکیه نکنید و مدل را دوباره ارزیابی کنید.</p></div>
          </div>
        </Card>
      </div>

      <Card className="stress-test-card">
        <CardHeader title="تست حساسیت طلا به شوک‌های بازار" subtitle="اثرهای فرضی برای آماده‌سازی ذهنی؛ مقادیر پیش‌بینی قطعی نیستند" icon={GitBranch} />
        <div className="data-table-wrap">
          <table className="data-table stress-table">
            <thead><tr><th>شوک فرضی</th><th>اثر معمول بر طلا</th><th>شدت اثر</th><th>متغیر تأییدکننده</th><th>واکنش منطقی</th></tr></thead>
            <tbody>
              {[
                { shock: 'افزایش ۱٪ شاخص دلار', impact: 'فشار نزولی', tone: 'negative', strength: 'متوسط', confirm: 'تثبیت دلار بالای محدوده شکست', response: 'کاهش اندازه موقعیت خرید' },
                { shock: 'افزایش ۲۵ واحدی بازده اوراق', impact: 'فشار نزولی', tone: 'negative', strength: 'قابل‌توجه', confirm: 'افزایش هم‌زمان نرخ بهره واقعی', response: 'عدم ورود صرفاً به‌دلیل افت قیمت' },
                { shock: 'کاهش غیرمنتظره نرخ بهره', impact: 'حمایت صعودی', tone: 'positive', strength: 'قابل‌توجه', confirm: 'تضعیف دلار و بازده اوراق', response: 'انتظار برای تثبیت و ورود پلکانی' },
                { shock: 'افزایش ناگهانی ریسک ژئوپلیتیک', impact: 'افزایش نوسان', tone: 'neutral', strength: 'سریع و کوتاه‌مدت', confirm: 'جریان واقعی تقاضای امن', response: 'پرهیز از تعقیب جهش اولیه' },
              ].map((row) => (
                <tr key={row.shock}><td><strong>{row.shock}</strong></td><td><Badge tone={row.tone}>{row.impact}</Badge></td><td>{row.strength}</td><td>{row.confirm}</td><td>{row.response}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

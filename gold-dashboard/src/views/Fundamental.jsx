import {
  ArrowDownLeft,
  ArrowUpLeft,
  Building2,
  CircleDollarSign,
  Coins,
  Landmark,
  Percent,
  Scale,
  ShieldQuestion,
  TrendingDown,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, Card, CardHeader, ProgressBar } from '../components/UI';
import { macroFactors } from '../data/market';

const correlationData = [
  { month: 'فرور', gold: 100, dollar: 100, yield: 100 },
  { month: 'اردی', gold: 103, dollar: 98.7, yield: 99.2 },
  { month: 'خرد', gold: 101.8, dollar: 100.1, yield: 101.4 },
  { month: 'تیر', gold: 105.2, dollar: 98.9, yield: 99.8 },
  { month: 'مرد', gold: 108.6, dollar: 97.5, yield: 97.9 },
  { month: 'شهر', gold: 107.1, dollar: 98.2, yield: 98.5 },
  { month: 'مهر', gold: 111.4, dollar: 96.4, yield: 96.8 },
  { month: 'آبان', gold: 113.2, dollar: 95.8, yield: 97.1 },
  { month: 'آذر', gold: 111.7, dollar: 97.2, yield: 98.4 },
  { month: 'دی', gold: 115.8, dollar: 95.9, yield: 96.5 },
  { month: 'بهمن', gold: 118.4, dollar: 94.8, yield: 95.7 },
  { month: 'اسفن', gold: 120.6, dollar: 94.2, yield: 95.1 },
];

const demandData = [
  { name: 'آسیا', value: 286, color: '#d8b365' },
  { name: 'اروپا', value: 142, color: '#7f9fb5' },
  { name: 'خاورمیانه', value: 118, color: '#57a98a' },
  { name: 'آمریکا', value: 74, color: '#8b7aaa' },
];

const tooltipStyle = {
  background: '#171e26',
  border: '1px solid #303944',
  borderRadius: '10px',
  color: '#eef0eb',
  fontFamily: 'Vazirmatn',
  fontSize: '12px',
  direction: 'rtl',
};

export default function Fundamental() {
  return (
    <div className="view fundamental-view">
      <div className="view-intro">
        <div><span className="view-intro-icon"><Landmark size={22} /></span><div><h2>موتورهای پشت قیمت طلا</h2><p>دلار، نرخ بهره واقعی، تورم و جریان تقاضا را کنار هم ببینید. همه مقادیر این بخش نمایشی‌اند.</p></div></div>
        <Badge tone="neutral">افق تحلیل: ۳ تا ۱۲ ماه</Badge>
      </div>

      <div className="macro-metrics-grid">
        {macroFactors.map((factor, index) => {
          const icons = [CircleDollarSign, Percent, Landmark, TrendingDown];
          const Icon = icons[index];
          return (
            <Card className="macro-metric-card" key={factor.id}>
              <div className="macro-metric-head"><span><Icon size={19} /></span><small><bdi>{factor.symbol}</bdi></small></div>
              <h3>{factor.title}</h3>
              <div className="macro-value-row"><strong><bdi>{factor.value}</bdi></strong><Badge tone={factor.direction === 'positive' ? 'positive' : 'neutral'}>{factor.change}</Badge></div>
              <p>{factor.impact}</p>
            </Card>
          );
        })}
      </div>

      <div className="fundamental-main-grid">
        <Card className="correlation-card">
          <CardHeader title="حرکت نرمال‌شده طلا، دلار و بازده اوراق" subtitle="شاخص پایه = ۱۰۰ · داده ۱۲ ماهه نمایشی" icon={Scale} action={<Badge tone="positive">همبستگی طلا/دلار: <bdi>-0.72</bdi></Badge>} />
          <div className="correlation-legend"><span><i className="legend-gold" />طلا</span><span><i className="legend-blue" />شاخص دلار</span><span><i className="legend-purple" />بازده اوراق</span></div>
          <div className="macro-chart" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={correlationData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#252c34" vertical={false} strokeDasharray="3 5" />
                <XAxis dataKey="month" tick={{ fill: '#7e8895', fontSize: 11 }} axisLine={false} tickLine={false} dy={8} />
                <YAxis domain={[90, 124]} tick={{ fill: '#7e8895', fontSize: 11 }} axisLine={false} tickLine={false} orientation="right" width={38} />
                <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: '#9aa4b1', marginBottom: 8 }} />
                <Line name="طلا" type="monotone" dataKey="gold" stroke="#d8b365" strokeWidth={2.3} dot={false} />
                <Line name="دلار" type="monotone" dataKey="dollar" stroke="#68a6c8" strokeWidth={1.8} dot={false} />
                <Line name="بازده اوراق" type="monotone" dataKey="yield" stroke="#9c83c8" strokeWidth={1.8} dot={false} strokeDasharray="5 4" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-interpretation"><CircleDollarSign size={17} /><p>واگرایی طلا و دلار در این داده نمایشی با رابطه تاریخی منفی سازگار است؛ اما همبستگی ثابت نیست و در بحران‌ها ممکن است تغییر کند.</p></div>
        </Card>

        <Card className="real-rate-card">
          <CardHeader title="دماسنج نرخ بهره واقعی" subtitle="نرخ اسمی منهای انتظارات تورم" icon={Percent} />
          <div className="real-rate-display">
            <span>نرخ بهره واقعی فرضی</span>
            <strong><bdi>1.42%</bdi></strong>
            <Badge tone="positive"><ArrowDownLeft size={14} /> ۰.۱۲ واحد کاهش</Badge>
          </div>
          <div className="real-rate-scale">
            <div className="real-rate-track"><i style={{ right: '42%' }} /></div>
            <div><span>حمایت از طلا</span><span>فشار بر طلا</span></div>
          </div>
          <div className="real-rate-components">
            <div><span>بازده اسمی ۱۰ ساله</span><bdi>4.18%</bdi></div>
            <div><span>انتظارات تورمی</span><bdi>2.76%</bdi></div>
            <div><strong>نرخ واقعی محاسبه‌شده</strong><strong><bdi>1.42%</bdi></strong></div>
          </div>
          <div className="real-rate-note"><ShieldQuestion size={17} /><p>کاهش نرخ واقعی معمولاً برای طلا بهتر از کاهش صرف نرخ اسمی است.</p></div>
        </Card>
      </div>

      <div className="fundamental-bottom-grid">
        <Card className="demand-chart-card">
          <CardHeader title="تقاضای بانک‌های مرکزی" subtitle="شاخص فرضی خرید خالص بر اساس منطقه" icon={Building2} />
          <div className="demand-chart" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={demandData} margin={{ top: 12, right: 6, left: 6, bottom: 0 }}>
                <CartesianGrid stroke="#252c34" vertical={false} strokeDasharray="3 5" />
                <XAxis dataKey="name" tick={{ fill: '#8b95a2', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#76818f', fontSize: 11 }} axisLine={false} tickLine={false} orientation="right" width={35} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#ffffff05' }} />
                <Bar name="شاخص تقاضا" dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={44}>
                  {demandData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="demand-structure-card">
          <CardHeader title="ساختار تقاضای جهانی" subtitle="قدرت نسبی هر محرک در مدل نمایشی" icon={Coins} />
          <div className="demand-structure-list">
            {[
              { label: 'خرید بانک‌های مرکزی', value: 78, note: 'قوی · بلندمدت', tone: 'green' },
              { label: 'ورود سرمایه به ETF', value: 71, note: 'در حال بهبود', tone: 'green' },
              { label: 'تقاضای سرمایه‌گذاری', value: 64, note: 'بالای متوسط', tone: 'gold' },
              { label: 'تقاضای جواهر', value: 43, note: 'حساس به قیمت', tone: 'muted' },
            ].map((item) => (
              <div key={item.label}><div><span>{item.label}</span><small>{item.note}</small></div><ProgressBar value={item.value} tone={item.tone} showValue /></div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="macro-table-card">
        <CardHeader title="راهنمای اثر عوامل کلان" subtitle="این روابط احتمالی‌اند و باید با واکنش واقعی قیمت تأیید شوند" />
        <div className="data-table-wrap">
          <table className="data-table macro-guide-table">
            <thead><tr><th>عامل</th><th>وضعیت نمایشی</th><th>اثر متعارف بر طلا</th><th>توضیح</th><th>قدرت اثر</th></tr></thead>
            <tbody>
              {macroFactors.map((factor) => (
                <tr key={factor.id}>
                  <td><strong>{factor.title}</strong><small><bdi>{factor.symbol}</bdi></small></td>
                  <td><bdi>{factor.value}</bdi> <Badge tone={factor.direction === 'positive' ? 'positive' : 'neutral'}>{factor.change}</Badge></td>
                  <td><span className={factor.direction === 'positive' ? 'impact-positive' : 'impact-neutral'}>{factor.direction === 'positive' ? <ArrowUpLeft size={15} /> : <Scale size={15} />}{factor.impact}</span></td>
                  <td className="description-cell">{factor.description}</td>
                  <td><div className="table-score"><ProgressBar value={factor.score} tone={factor.direction === 'positive' ? 'green' : 'gold'} /><bdi>{factor.score}</bdi></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

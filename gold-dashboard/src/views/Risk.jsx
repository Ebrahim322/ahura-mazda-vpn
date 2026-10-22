import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpLeft,
  Calculator,
  CheckCircle2,
  CircleAlert,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  WalletCards,
} from 'lucide-react';
import { Badge, Card, CardHeader } from '../components/UI';
import { formatNumber, formatUsd } from '../data/market';

function NumberField({ label, value, onChange, suffix, step = 'any', hint }) {
  return (
    <label className="number-field">
      <span>{label}{hint && <small>{hint}</small>}</span>
      <div><input type="number" min="0" step={step} value={value} onChange={(event) => onChange(event.target.value)} dir="ltr" inputMode="decimal" />{suffix && <em>{suffix}</em>}</div>
    </label>
  );
}

function loadSavedPlans() {
  try {
    return JSON.parse(localStorage.getItem('talayar-trade-plans') || '[]');
  } catch {
    return [];
  }
}

export default function Risk({ analysis, onToast }) {
  const [direction, setDirection] = useState('long');
  const [capital, setCapital] = useState('100000');
  const [riskPercent, setRiskPercent] = useState('1');
  const [entry, setEntry] = useState(analysis.price.toFixed(2));
  const [stop, setStop] = useState(analysis.stop.toFixed(2));
  const [target, setTarget] = useState(analysis.target.toFixed(2));
  const [savedPlans, setSavedPlans] = useState(loadSavedPlans);

  const calculation = useMemo(() => {
    const values = { capital: Number(capital), risk: Number(riskPercent), entry: Number(entry), stop: Number(stop), target: Number(target) };
    const validNumbers = Object.values(values).every((value) => Number.isFinite(value) && value > 0);
    const validStop = validNumbers && (direction === 'long' ? values.stop < values.entry : values.stop > values.entry);
    const validTarget = validNumbers && (direction === 'long' ? values.target > values.entry : values.target < values.entry);
    const riskDistance = Math.abs(values.entry - values.stop);
    const targetDistance = Math.abs(values.target - values.entry);
    const riskAmount = validNumbers ? values.capital * values.risk / 100 : 0;
    const ounces = riskDistance > 0 ? riskAmount / riskDistance : 0;
    const rewardAmount = ounces * targetDistance;
    return {
      ...values,
      valid: validNumbers && validStop && validTarget && riskDistance > 0,
      validStop,
      validTarget,
      riskDistance,
      riskAmount,
      ounces,
      lots: ounces / 100,
      positionValue: ounces * values.entry,
      rewardAmount,
      rewardRatio: riskDistance > 0 ? targetDistance / riskDistance : 0,
      returnPercent: values.capital > 0 ? rewardAmount / values.capital * 100 : 0,
    };
  }, [capital, riskPercent, entry, stop, target, direction]);

  const applyModel = () => {
    setEntry(analysis.price.toFixed(2));
    setStop((direction === 'long' ? analysis.stop : analysis.price + analysis.atr * 1.5).toFixed(2));
    setTarget((direction === 'long' ? analysis.target : analysis.price - analysis.atr * 2.4).toFixed(2));
    onToast('سطوح مدل در ماشین‌حساب اعمال شد');
  };

  const changeDirection = (value) => {
    setDirection(value);
    const entryValue = Number(entry) || analysis.price;
    const distance = Math.max(analysis.atr * 1.5, 1);
    const reward = Math.max(analysis.atr * 2.4, 1.5);
    setStop((value === 'long' ? entryValue - distance : entryValue + distance).toFixed(2));
    setTarget((value === 'long' ? entryValue + reward : entryValue - reward).toFixed(2));
  };

  const savePlan = () => {
    if (!calculation.valid) return;
    const plan = {
      id: Date.now(),
      createdAt: new Date().toISOString(),
      direction,
      capital: Number(capital),
      riskPercent: Number(riskPercent),
      entry: Number(entry),
      stop: Number(stop),
      target: Number(target),
      ounces: calculation.ounces,
    };
    const next = [plan, ...savedPlans].slice(0, 5);
    setSavedPlans(next);
    localStorage.setItem('talayar-trade-plans', JSON.stringify(next));
    onToast('برنامه معامله روی همین دستگاه ذخیره شد');
  };

  const removePlan = (id) => {
    const next = savedPlans.filter((plan) => plan.id !== id);
    setSavedPlans(next);
    localStorage.setItem('talayar-trade-plans', JSON.stringify(next));
  };

  const loadPlan = (plan) => {
    setDirection(plan.direction);
    setCapital(String(plan.capital));
    setRiskPercent(String(plan.riskPercent));
    setEntry(String(plan.entry));
    setStop(String(plan.stop));
    setTarget(String(plan.target));
    onToast('برنامه ذخیره‌شده بارگذاری شد');
  };

  return (
    <div className="view risk-view">
      <div className="view-intro">
        <div><span className="view-intro-icon"><ShieldCheck size={22} /></span><div><h2>اول بقا، بعد بازدهی</h2><p>پیش از خرید یا فروش، بیشترین زیان قابل‌قبول و اندازه موقعیت را مشخص کنید.</p></div></div>
        <Badge tone="positive"><ShieldCheck size={13} /> محاسبه بدون کارمزد و اسلیپیج</Badge>
      </div>

      <div className="risk-main-grid">
        <Card className="calculator-card">
          <CardHeader title="ماشین‌حساب اندازه موقعیت" subtitle="بر اساس فاصله ورود تا حد ضرر، نه احساس یا اطمینان به تحلیل" icon={Calculator} action={<button className="small-action-button" type="button" onClick={applyModel}><RotateCcw size={14} /> سطوح مدل</button>} />
          <div className="direction-selector">
            <button type="button" className={direction === 'long' ? 'active long' : ''} onClick={() => changeDirection('long')}><ArrowUpLeft size={18} /><span>موقعیت خرید</span><small>سود از افزایش قیمت</small></button>
            <button type="button" className={direction === 'short' ? 'active short' : ''} onClick={() => changeDirection('short')}><ArrowDownLeft size={18} /><span>موقعیت فروش</span><small>سود از کاهش قیمت</small></button>
          </div>
          <div className="calculator-fields">
            <NumberField label="سرمایه کل" hint="دلار" value={capital} onChange={setCapital} suffix="USD" />
            <NumberField label="قیمت ورود" hint="دلار / انس" value={entry} onChange={setEntry} suffix="$" />
            <div className="risk-percent-field">
              <NumberField label="ریسک هر معامله" hint="حداکثر ۳٪ در ابزار" value={riskPercent} onChange={(value) => setRiskPercent(Math.min(3, Number(value)).toString())} suffix="%" />
              <input aria-label="درصد ریسک" type="range" min="0.25" max="3" step="0.25" value={Number(riskPercent) || 0.25} onChange={(event) => setRiskPercent(event.target.value)} />
              <div><span>محتاط ۰.۲۵٪</span><span>پرریسک ۳٪</span></div>
            </div>
            <NumberField label="حد ضرر" hint="نقطه ابطال تحلیل" value={stop} onChange={setStop} suffix="$" />
            <NumberField label="حد سود" hint="هدف اول معامله" value={target} onChange={setTarget} suffix="$" />
            <div className="risk-distance-box"><span>فاصله تا حد ضرر</span><strong><bdi>${formatUsd(calculation.riskDistance)}</bdi></strong><small><bdi>{calculation.entry ? ((calculation.riskDistance / calculation.entry) * 100).toFixed(2) : '0.00'}%</bdi> از قیمت ورود</small></div>
          </div>
          {(!calculation.validStop || !calculation.validTarget) && (
            <div className="form-error"><CircleAlert size={17} /><span>{!calculation.validStop ? (direction === 'long' ? 'در معامله خرید، حد ضرر باید پایین‌تر از قیمت ورود باشد.' : 'در معامله فروش، حد ضرر باید بالاتر از قیمت ورود باشد.') : (direction === 'long' ? 'در معامله خرید، حد سود باید بالاتر از قیمت ورود باشد.' : 'در معامله فروش، حد سود باید پایین‌تر از قیمت ورود باشد.')}</span></div>
          )}
          <div className="calculator-actions"><button className="primary-button" type="button" onClick={savePlan} disabled={!calculation.valid}><Save size={17} /> ذخیره برنامه معامله</button><span>ذخیره فقط در مرورگر شما انجام می‌شود.</span></div>
        </Card>

        <div className="risk-results-stack">
          <Card className="risk-result-card">
            <CardHeader title="نتیجه محاسبه" subtitle="اندازه پیشنهادی بر اساس ریسک تعیین‌شده" />
            <div className="position-result">
              <span>اندازه موقعیت</span>
              <strong><bdi>{formatNumber(calculation.ounces, 3)}</bdi><small>انس</small></strong>
              <p>معادل <bdi>{formatNumber(calculation.lots, 4)}</bdi> لات استاندارد ۱۰۰ انسی</p>
            </div>
            <div className="risk-results-grid">
              <div><span>زیان در صورت حد ضرر</span><strong className="text-negative"><bdi>-${formatNumber(calculation.riskAmount, 2)}</bdi></strong><small><bdi>{Number(riskPercent || 0).toFixed(2)}%</bdi> سرمایه</small></div>
              <div><span>سود در صورت حد سود</span><strong className="text-positive"><bdi>+${formatNumber(calculation.rewardAmount, 2)}</bdi></strong><small><bdi>{calculation.returnPercent.toFixed(2)}%</bdi> سرمایه</small></div>
              <div><span>نسبت بازده به ریسک</span><strong className={calculation.rewardRatio >= 2 ? 'text-positive' : 'text-warning'}><bdi>{calculation.rewardRatio.toFixed(2)} : 1</bdi></strong><small>{calculation.rewardRatio >= 2 ? 'در محدوده مطلوب مدل' : 'کمتر از حد مطلوب ۲'}</small></div>
              <div><span>ارزش اسمی موقعیت</span><strong><bdi>${formatNumber(calculation.positionValue, 0)}</bdi></strong><small>بدون احتساب اهرم و کارمزد</small></div>
            </div>
            {calculation.positionValue > Number(capital) && <div className="leverage-warning"><CircleAlert size={17} /><p>ارزش اسمی از سرمایه بیشتر است و نیازمند اهرم خواهد بود. اهرم علاوه بر سود، سرعت زیان و خطر کال‌مارجین را بالا می‌برد.</p></div>}
          </Card>
          <Card className="risk-budget-card">
            <div className="risk-budget-visual" style={{ background: `conic-gradient(var(--red) 0 ${Math.min(Number(riskPercent) || 0, 10) * 10}%, #26303a 0)` }}><div><WalletCards size={21} /><strong><bdi>{Number(riskPercent || 0).toFixed(2)}%</bdi></strong><span>سرمایه در ریسک</span></div></div>
            <div><h3>بودجه زیان مشخص است</h3><p>با این تنظیم، اگر تحلیل اشتباه باشد، زیان برنامه‌ریزی‌شده <bdi>${formatNumber(calculation.riskAmount, 0)}</bdi> خواهد بود.</p><small>باقی سرمایه برای فرصت‌های بعدی محفوظ می‌ماند.</small></div>
          </Card>
        </div>
      </div>

      <div className="risk-bottom-grid">
        <Card className="saved-plans-card">
          <CardHeader title="برنامه‌های ذخیره‌شده" subtitle={`${savedPlans.length.toLocaleString('fa-IR')} برنامه در این مرورگر`} icon={Save} />
          {savedPlans.length ? <div className="saved-plan-list">{savedPlans.map((plan) => (
            <div className="saved-plan-row" key={plan.id}>
              <button type="button" className="saved-plan-load" onClick={() => loadPlan(plan)}>
                <Badge tone={plan.direction === 'long' ? 'positive' : 'negative'}>{plan.direction === 'long' ? 'خرید' : 'فروش'}</Badge>
                <div><strong><bdi>${formatUsd(plan.entry)}</bdi> ← <bdi>${formatUsd(plan.target)}</bdi></strong><span>حد ضرر <bdi>${formatUsd(plan.stop)}</bdi> · ریسک <bdi>{plan.riskPercent}%</bdi></span></div>
                <RotateCcw size={16} />
              </button>
              <button className="icon-button delete-plan" type="button" onClick={() => removePlan(plan.id)} aria-label="حذف برنامه"><Trash2 size={16} /></button>
            </div>
          ))}</div> : <div className="saved-empty"><Save size={25} /><p>هنوز برنامه‌ای ذخیره نشده است.</p><small>پس از محاسبه، برنامه را برای مرور بعدی ذخیره کنید.</small></div>}
        </Card>
        <Card className="risk-rules-card">
          <CardHeader title="چهار قانون پیش از اجرای معامله" icon={CheckCircle2} />
          <div className="risk-rules-list">
            {[
              'حد ضرر را پیش از ورود مشخص کنید، نه بعد از زیان.',
              'اندازه موقعیت را با ریسک ثابت محاسبه کنید؛ اهرم را افزایش ندهید.',
              'پیش از رویدادهای پراهمیت، احتمال گپ و اسلیپیج را بپذیرید.',
              'بعد از چند زیان متوالی، معامله را متوقف و فرایند را بازبینی کنید.',
            ].map((rule, index) => <div key={rule}><span>{(index + 1).toLocaleString('fa-IR')}</span><p>{rule}</p></div>)}
          </div>
        </Card>
      </div>
    </div>
  );
}

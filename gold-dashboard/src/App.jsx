import { useCallback, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpLeft,
  Bell,
  BookOpen,
  CheckCircle2,
  CircleAlert,
  CircleDollarSign,
  Database,
  Info,
  Layers3,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import { Badge, DemoNotice, Modal, ProgressBar, Toast } from './components/UI';
import Overview from './views/Overview';
import Technical from './views/Technical';
import Fundamental from './views/Fundamental';
import News from './views/News';
import Scenarios from './views/Scenarios';
import Risk from './views/Risk';
import { analyzeMarket } from './lib/indicators';
import { DEMO_PRICE, formatUsd, generateDailySeries } from './data/market';

const viewMeta = {
  overview: { title: 'نمای کلی بازار', subtitle: 'تصویر چندلایه از انس جهانی طلا و عوامل مؤثر بر آن' },
  technical: { title: 'تحلیل تکنیکال', subtitle: 'روند، مومنتوم، نوسان و سطوح کلیدی قیمت' },
  fundamental: { title: 'بنیادین و اقتصاد کلان', subtitle: 'اثر دلار، نرخ بهره، تورم و جریان تقاضا بر طلا' },
  news: { title: 'اخبار و احساسات', subtitle: 'تحلیل جهت اثر خبرها و رویدادهای مهم بازار' },
  scenarios: { title: 'سناریوهای بازار', subtitle: 'برنامه‌ریزی برای مسیرهای مختلف به‌جای یک پیش‌بینی قطعی' },
  risk: { title: 'مدیریت سرمایه و ریسک', subtitle: 'محاسبه حد زیان، اندازه موقعیت و نسبت بازده به ریسک' },
};

const initialNotifications = [
  { id: 1, title: 'قیمت به ناحیه مقاومت نزدیک شد', text: 'فاصله قیمت مدل تا مقاومت اصلی کمتر از یک ATR است.', time: '۱۰ دقیقه پیش', read: false, tone: 'warning' },
  { id: 2, title: 'تأیید مومنتوم روزانه', text: 'MACD در داده نمایشی بالای خط سیگنال باقی مانده است.', time: '۴۰ دقیقه پیش', read: false, tone: 'positive' },
  { id: 3, title: 'یادآوری رویداد پراهمیت', text: 'پیش از رویداد بانک مرکزی، اندازه موقعیت را بازبینی کنید.', time: '۲ ساعت پیش', read: true, tone: 'neutral' },
];

function timeLabel(date = new Date()) {
  return new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(date);
}

export default function App() {
  const [activeView, setActiveView] = useState('overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [currentPrice, setCurrentPrice] = useState(DEMO_PRICE);
  const [priceInput, setPriceInput] = useState(String(DEMO_PRICE));
  const [lastUpdated, setLastUpdated] = useState(timeLabel());
  const [refreshing, setRefreshing] = useState(false);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [settings, setSettings] = useState({ signalAlerts: true, eventAlerts: true, compactNumbers: false });

  const daily = useMemo(() => generateDailySeries(currentPrice), [currentPrice]);
  const analysis = useMemo(() => analyzeMarket(daily), [daily]);
  const dayChange = ((currentPrice - daily[daily.length - 2].price) / daily[daily.length - 2].price) * 100;
  const unread = notifications.filter((item) => !item.read).length;
  const closeModal = useCallback(() => setModal(null), []);
  const showToast = useCallback((message) => setToast(message), []);

  const navigate = (view) => {
    setActiveView(view);
    setMobileOpen(false);
    setNotificationsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDataModal = () => {
    setPriceInput(currentPrice.toFixed(2));
    setModal({ type: 'data' });
  };

  const saveManualPrice = (event) => {
    event.preventDefault();
    const value = Number(priceInput);
    if (!Number.isFinite(value) || value <= 0 || value > 1000000) return;
    setCurrentPrice(value);
    setLastUpdated(timeLabel());
    setModal(null);
    showToast('قیمت دستی ثبت و تمام محاسبات به‌روزرسانی شد');
  };

  const refreshAnalysis = () => {
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      setLastUpdated(timeLabel());
      showToast('تحلیل با آخرین داده موجود دوباره اجرا شد');
    }, 800);
  };

  const markAllRead = () => {
    setNotifications((items) => items.map((item) => ({ ...item, read: true })));
  };

  const renderView = () => {
    if (activeView === 'technical') return <Technical daily={daily} analysis={analysis} currentPrice={currentPrice} />;
    if (activeView === 'fundamental') return <Fundamental />;
    if (activeView === 'news') return <News onSelectNews={(news) => setModal({ type: 'news', data: news })} />;
    if (activeView === 'scenarios') return <Scenarios analysis={analysis} onNavigate={navigate} />;
    if (activeView === 'risk') return <Risk analysis={analysis} onToast={showToast} />;
    return (
      <Overview
        daily={daily}
        analysis={analysis}
        currentPrice={currentPrice}
        onNavigate={navigate}
        onSelectNews={(news) => setModal({ type: 'news', data: news })}
        onSignalDetails={() => setModal({ type: 'analysis' })}
        onToast={showToast}
      />
    );
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onNavigate={navigate}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onSettings={() => setModal({ type: 'settings' })}
        onHelp={() => setModal({ type: 'help' })}
        currentPrice={currentPrice}
        dayChange={dayChange}
      />
      <div className="workspace">
        <Header
          {...viewMeta[activeView]}
          onMenu={() => setMobileOpen(true)}
          onOpenData={openDataModal}
          onRefresh={refreshAnalysis}
          refreshing={refreshing}
          lastUpdated={lastUpdated}
          unread={unread}
          onNotifications={() => setNotificationsOpen((value) => !value)}
        />
        {notificationsOpen && (
          <div className="notifications-panel">
            <div className="notifications-head"><div><Bell size={18} /><h2>اعلان‌های تحلیلی</h2></div><button type="button" onClick={markAllRead}>خواندن همه</button></div>
            <div className="notifications-list">
              {notifications.map((notification) => (
                <button type="button" key={notification.id} className={`notification-row ${notification.read ? 'read' : ''}`} onClick={() => setNotifications((items) => items.map((item) => item.id === notification.id ? { ...item, read: true } : item))}>
                  <span className={`notification-icon notification-${notification.tone}`}>{notification.tone === 'positive' ? <ArrowUpLeft size={17} /> : notification.tone === 'warning' ? <CircleAlert size={17} /> : <Info size={17} />}</span>
                  <div><strong>{notification.title}</strong><p>{notification.text}</p><small>{notification.time}</small></div>
                  {!notification.read && <i />}
                </button>
              ))}
            </div>
            <div className="notifications-foot">اعلان‌ها در نسخه نمایشی بر اساس داده فرضی ساخته می‌شوند.</div>
          </div>
        )}
        <main className="main-content">{renderView()}</main>
        <footer className="app-footer">
          <div><ShieldCheck size={17} /><p><strong>یادآوری ریسک:</strong> طلا و ابزارهای مرتبط می‌توانند به‌شدت نوسان کنند. خروجی این برنامه توصیه مالی شخصی یا تضمین سود نیست؛ برای تصمیم واقعی، داده معتبر و شرایط مالی خود را بررسی کنید.</p></div>
          <span>طلایار · تحلیل مسئولانه، تصمیم آگاهانه</span>
        </footer>
      </div>

      {modal?.type === 'data' && (
        <Modal title="منبع داده و قیمت پایه" subtitle="شفافیت داده، اولین بخش یک تحلیل قابل اعتماد است" onClose={closeModal}>
          <DemoNotice />
          <div className="data-status-box"><span><Database size={21} /></span><div><strong>موتور داده واقعی متصل نیست</strong><p>در این نسخه، تاریخچه قیمت، اخبار و شاخص‌های کلان به‌صورت مصنوعی تولید می‌شوند. می‌توانید آخرین قیمت را دستی تغییر دهید تا منطق محاسبات را آزمایش کنید.</p></div></div>
          <form onSubmit={saveManualPrice} className="manual-price-form">
            <label><span>آخرین قیمت انس جهانی <small>دلار آمریکا</small></span><div><bdi>$</bdi><input autoFocus type="number" min="0.01" max="1000000" step="0.01" dir="ltr" value={priceInput} onChange={(event) => setPriceInput(event.target.value)} /></div></label>
            <p><Info size={15} /> سایر تاریخچه و داده‌های کلان همچنان نمایشی می‌مانند؛ این عدد را قیمت لحظه‌ای واقعی تلقی نکنید.</p>
            <button type="submit" className="primary-button" disabled={!Number(priceInput) || Number(priceInput) <= 0}><Save size={17} /> ثبت و اجرای مجدد تحلیل</button>
          </form>
          <div className="data-roadmap"><strong>برای استفاده عملیاتی</strong><p>اتصال به یک ارائه‌دهنده معتبر قیمت لحظه‌ای و OHLC، به‌همراه منبع اخبار و تقویم اقتصادی لازم است. ساختار رابط برای این اتصال آماده شده است.</p></div>
        </Modal>
      )}

      {modal?.type === 'analysis' && (
        <Modal title="چرا مدل به این جمع‌بندی رسید؟" subtitle="هیچ سیگنالی بدون دلیل و نقطه ابطال ارائه نمی‌شود" onClose={closeModal} size="large">
          <div className="analysis-modal-summary"><span className="analysis-modal-icon"><Sparkles size={25} /></span><div><Badge tone={analysis.tone}>{analysis.signal}</Badge><h3>امتیاز ترکیبی {analysis.overallScore.toLocaleString('fa-IR')} از ۱۰۰</h3><p>این امتیاز شدت هم‌راستایی عوامل را می‌سنجد، نه احتمال قطعی سود.</p></div></div>
          <div className="analysis-score-grid">
            {[
              { label: 'تکنیکال و روند', value: analysis.technicalScore, weight: '۵۰٪', note: analysis.technicalScore >= 58 ? 'روند و مومنتوم حمایت‌کننده' : 'تأییدهای تکنیکال ناکافی' },
              { label: 'اقتصاد کلان', value: analysis.macroScore, weight: '۲۵٪', note: 'دلار و نرخ بهره در وضعیت فرضی حمایت‌کننده' },
              { label: 'احساسات و جریان خبر', value: analysis.sentimentScore, weight: '۱۵٪', note: 'برتری نسبی اخبار مثبت در داده نمونه' },
              { label: 'ریسک و ژئوپلیتیک', value: analysis.riskScore, weight: '۱۰٪', note: 'تقاضای امن متوسط، بدون شوک شدید' },
            ].map((factor) => <div key={factor.label}><div><span>{factor.label}</span><Badge tone="neutral">وزن {factor.weight}</Badge></div><strong><bdi>{factor.value}/100</bdi></strong><ProgressBar value={factor.value} tone={factor.value >= 58 ? 'green' : 'gold'} /><p>{factor.note}</p></div>)}
          </div>
          <div className="analysis-evidence">
            <h3>تأییدهای قابل بررسی</h3>
            <div><CheckCircle2 size={17} /><span>قیمت {analysis.price > analysis.ma20 ? 'بالاتر' : 'پایین‌تر'} از میانگین ۲۰ روزه است: <bdi>${formatUsd(analysis.ma20)}</bdi></span></div>
            <div><CheckCircle2 size={17} /><span>وضعیت RSI برابر <bdi>{analysis.rsi.toFixed(1)}</bdi> است؛ عددی بین ۳۰ تا ۷۰ اشباع محسوب نمی‌شود.</span></div>
            <div><CheckCircle2 size={17} /><span>هیستوگرام MACD برابر <bdi>{analysis.macd.histogram.toFixed(2)}</bdi> و مومنتوم کوتاه‌مدت {analysis.macd.histogram >= 0 ? 'مثبت' : 'منفی'} است.</span></div>
          </div>
          <div className="analysis-modal-warning"><CircleAlert size={18} /><p>اگر قیمت به <bdi>${formatUsd(analysis.stop)}</bdi> برسد، سناریوی خرید مدل باطل می‌شود. این سطح جایگزین بررسی شخصی و مدیریت نقدینگی نیست.</p></div>
          <button type="button" className="primary-button full-button" onClick={() => { closeModal(); navigate('risk'); }}>ساخت برنامه بر اساس این سطوح</button>
        </Modal>
      )}

      {modal?.type === 'news' && (
        <Modal title={modal.data.title} subtitle={`${modal.data.category} · ${modal.data.time}`} onClose={closeModal}>
          <div className="news-modal-meta"><Badge tone={modal.data.sentiment === 'positive' ? 'positive' : modal.data.sentiment === 'negative' ? 'negative' : 'neutral'}>{modal.data.sentiment === 'positive' ? <ArrowUpLeft size={14} /> : modal.data.sentiment === 'negative' ? <ArrowDownLeft size={14} /> : null}{modal.data.sentimentLabel} برای طلا</Badge><Badge tone="neutral">اهمیت: {modal.data.impact}</Badge><span>{modal.data.source}</span></div>
          <p className="news-modal-summary">{modal.data.summary}</p>
          <div className="news-impact-box"><span><Layers3 size={20} /></span><div><h3>چگونه این خبر را بخوانیم؟</h3><p>ابتدا واکنش دلار و بازده اوراق را ببینید، سپس تثبیت قیمت طلا را بررسی کنید. یک تیتر مثبت به‌تنهایی مجوز ورود نیست و اثر آن ممکن است از قبل در قیمت لحاظ شده باشد.</p></div></div>
          <div className="news-modal-checklist"><h3>سه پرسش پیش از واکنش</h3><div><CheckCircle2 size={16} />آیا داده واقعی از انتظار بازار بهتر یا بدتر بوده است؟</div><div><CheckCircle2 size={16} />آیا قیمت پس از خبر، سطح مهم را تثبیت کرده است؟</div><div><CheckCircle2 size={16} />آیا نوسان و اسپرد برای اندازه موقعیت شما مناسب است؟</div></div>
          <DemoNotice compact />
        </Modal>
      )}

      {modal?.type === 'settings' && (
        <Modal title="تنظیمات و تجربه تحلیل" subtitle="تنظیمات اعلان در این نمونه به‌صورت محلی نگهداری می‌شود" onClose={closeModal}>
          <div className="settings-list">
            {[
              { key: 'signalAlerts', title: 'اعلان تغییر سیگنال', text: 'نمایش اعلان هنگام تغییر جمع‌بندی الگوریتم', icon: Sparkles },
              { key: 'eventAlerts', title: 'یادآوری رویدادهای مهم', text: 'هشدار پیش از رویدادهای پراهمیت تقویم', icon: Bell },
              { key: 'compactNumbers', title: 'نمایش فشرده اعداد بزرگ', text: 'تنظیم ظاهری برای نمایش مقادیر پولی', icon: CircleDollarSign },
            ].map(({ key, title, text, icon: Icon }) => (
              <div className="setting-row" key={key}><span className="setting-icon"><Icon size={19} /></span><div><strong>{title}</strong><p>{text}</p></div><button type="button" role="switch" aria-checked={settings[key]} className={`switch ${settings[key] ? 'on' : ''}`} onClick={() => { setSettings((value) => ({ ...value, [key]: !value[key] })); showToast('تنظیمات تغییر کرد'); }}><i /></button></div>
            ))}
          </div>
          <button type="button" className="data-settings-link" onClick={openDataModal}><Database size={18} /><div><strong>مدیریت منبع داده</strong><p>مشاهده وضعیت اتصال و ورود قیمت دستی</p></div><span>داده نمایشی</span></button>
          <div className="settings-note"><Settings size={16} /> اتصال به حساب کارگزاری یا اجرای خودکار معامله در این نسخه وجود ندارد.</div>
        </Modal>
      )}

      {modal?.type === 'help' && (
        <Modal title="راهنمای سریع طلایار" subtitle="از داده تا تصمیم، در پنج قدم" onClose={closeModal}>
          <div className="help-steps">
            {[
              ['۱', 'منبع داده را بسنجید', 'پیش از هر تحلیل واقعی، مطمئن شوید قیمت و تاریخچه از منبع معتبر و به‌روز هستند. وضعیت فعلی برنامه «داده نمایشی» است.'],
              ['۲', 'روند را ببینید', 'در نمای کلی و تحلیل تکنیکال، جایگاه قیمت نسبت به میانگین‌ها، RSI و MACD را بررسی کنید.'],
              ['۳', 'محرک‌ها را بفهمید', 'دلار، نرخ بهره واقعی، جریان ETF و اخبار را کنار نمودار بگذارید؛ هیچ عاملی جدا از بقیه نیست.'],
              ['۴', 'برای چند مسیر برنامه بریزید', 'در بخش سناریوها، محرک و نقطه ابطال صعود، نوسان و نزول را بخوانید.'],
              ['۵', 'ریسک را عدد کنید', 'در ماشین‌حساب، حد ضرر و سرمایه را وارد کنید تا اندازه موقعیت و بیشترین زیان مشخص شود.'],
            ].map(([number, title, text]) => <div key={number}><span>{number}</span><div><h3>{title}</h3><p>{text}</p></div></div>)}
          </div>
          <button className="primary-button full-button" type="button" onClick={closeModal}><BookOpen size={17} /> متوجه شدم</button>
        </Modal>
      )}

      {toast && <Toast message={toast} onClose={() => setToast('')} />}
    </div>
  );
}

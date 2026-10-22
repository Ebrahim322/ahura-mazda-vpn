import { formatUsd } from '../data/market';
import {
  LayoutDashboard,
  LineChart,
  Landmark,
  Newspaper,
  Waypoints,
  ShieldCheck,
  Settings,
  CircleHelp,
  X,
  Sparkles,
} from 'lucide-react';

export const navigation = [
  { id: 'overview', label: 'نمای کلی بازار', icon: LayoutDashboard },
  { id: 'technical', label: 'تحلیل تکنیکال', icon: LineChart },
  { id: 'fundamental', label: 'بنیادین و اقتصاد کلان', icon: Landmark },
  { id: 'news', label: 'اخبار و احساسات', icon: Newspaper, count: 5 },
  { id: 'scenarios', label: 'سناریوهای بازار', icon: Waypoints },
  { id: 'risk', label: 'مدیریت سرمایه و ریسک', icon: ShieldCheck },
];

export default function Sidebar({ activeView, onNavigate, mobileOpen, onClose, onSettings, onHelp, currentPrice, dayChange }) {
  const navigate = (id) => {
    onNavigate(id);
    onClose();
  };

  return (
    <>
      <div className={`sidebar-overlay ${mobileOpen ? 'visible' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 44 44">
              <path d="M22 4 39 14v16L22 40 5 30V14Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="m13 27 9-15 9 15-9 6Z" fill="currentColor" opacity=".94" />
              <path d="m13 27 9-5 9 5" fill="none" stroke="#101418" strokeWidth="1.3" />
            </svg>
          </div>
          <div>
            <strong>طلایار</strong>
            <span>دستیار تحلیل طلا</span>
          </div>
          <button className="sidebar-close icon-button" type="button" onClick={onClose} aria-label="بستن منو"><X size={20} /></button>
        </div>

        <div className="sidebar-market">
          <div className="sidebar-market-top">
            <span><i /> XAU / USD</span>
            <bdi className={dayChange >= 0 ? '' : 'negative'}>{dayChange >= 0 ? '+' : ''}{dayChange.toFixed(2)}%</bdi>
          </div>
          <strong><bdi>${formatUsd(currentPrice)}</bdi></strong>
          <small>انس جهانی طلا · داده نمایشی</small>
        </div>

        <nav className="main-nav" aria-label="بخش‌های اصلی">
          <span className="nav-caption">فضای تحلیل</span>
          {navigation.map(({ id, label, icon: Icon, count }) => (
            <button
              key={id}
              type="button"
              className={`nav-item ${activeView === id ? 'active' : ''}`}
              onClick={() => navigate(id)}
              aria-current={activeView === id ? 'page' : undefined}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{label}</span>
              {count && <em>{count.toLocaleString('fa-IR')}</em>}
              {activeView === id && <i className="nav-active-line" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="ai-note">
            <span><Sparkles size={17} /></span>
            <div>
              <strong>تصمیم، فقط یک عدد نیست</strong>
              <p>سیگنال را با حد ضرر و افق زمانی خودتان بسنجید.</p>
            </div>
          </div>
          <button className="nav-item" type="button" onClick={onSettings}><Settings size={19} /><span>تنظیمات و منبع داده</span></button>
          <button className="nav-item" type="button" onClick={onHelp}><CircleHelp size={19} /><span>راهنمای استفاده</span></button>
          <div className="sidebar-version"><span>TALAYAR</span><bdi>v1.0</bdi></div>
        </div>
      </aside>
    </>
  );
}

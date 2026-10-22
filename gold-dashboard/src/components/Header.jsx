import { Bell, CalendarDays, Database, Menu, RefreshCw } from 'lucide-react';

const faDate = new Intl.DateTimeFormat('fa-IR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export default function Header({ title, subtitle, onMenu, onOpenData, onRefresh, refreshing, lastUpdated, onNotifications, unread }) {
  return (
    <header className="topbar">
      <div className="topbar-title">
        <button className="mobile-menu icon-button" type="button" onClick={onMenu} aria-label="باز کردن منو"><Menu size={22} /></button>
        <div>
          <div className="topbar-heading-row">
            <h1>{title}</h1>
            <span className="topbar-symbol">XAU/USD</span>
          </div>
          <p>{subtitle}</p>
        </div>
      </div>
      <div className="topbar-actions">
        <div className="topbar-date">
          <CalendarDays size={17} />
          <span>{faDate.format(new Date())}</span>
        </div>
        <button className="data-source-button" type="button" onClick={onOpenData}>
          <Database size={16} />
          <span>داده نمایشی</span>
          <i />
        </button>
        <button className="refresh-button" type="button" onClick={onRefresh} disabled={refreshing}>
          <RefreshCw size={17} className={refreshing ? 'spin' : ''} />
          <span>{refreshing ? 'در حال پردازش' : 'اجرای مجدد تحلیل'}</span>
        </button>
        <div className="notification-wrap">
          <button className="icon-button notification-button" type="button" onClick={onNotifications} aria-label="اعلان‌ها">
            <Bell size={20} />
            {unread > 0 && <span>{unread.toLocaleString('fa-IR')}</span>}
          </button>
        </div>
      </div>
      <span className="last-update">آخرین پردازش: <bdi>{lastUpdated}</bdi></span>
    </header>
  );
}

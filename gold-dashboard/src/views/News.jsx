import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpLeft,
  BarChart3,
  CalendarClock,
  ChevronLeft,
  Clock3,
  Newspaper,
  Search,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { Badge, Card, CardHeader } from '../components/UI';
import { economicEvents, newsItems } from '../data/market';

const filters = [
  { id: 'all', label: 'همه' },
  { id: 'positive', label: 'مثبت برای طلا' },
  { id: 'neutral', label: 'خنثی' },
  { id: 'negative', label: 'منفی / ریسک' },
];

export default function News({ onSelectNews }) {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const filteredNews = useMemo(() => newsItems.filter((news) => {
    const matchesFilter = filter === 'all' || news.sentiment === filter;
    const matchesQuery = !query.trim() || `${news.title} ${news.category}`.includes(query.trim());
    return matchesFilter && matchesQuery;
  }), [filter, query]);

  return (
    <div className="view news-view">
      <div className="view-intro">
        <div><span className="view-intro-icon"><Newspaper size={22} /></span><div><h2>خبر را به اثر قابل فهم تبدیل کنید</h2><p>جهت اثر، اهمیت و افق زمانی هر خبر نمایشی را از خود تیتر جدا کنید.</p></div></div>
        <Badge tone="neutral"><Clock3 size={13} /> پایش ۲۴ ساعته · نمایشی</Badge>
      </div>

      <div className="news-insights-grid">
        <Card className="sentiment-card">
          <CardHeader title="دماسنج احساسات" subtitle="ترکیب خبر، جریان سرمایه و نوسان" icon={Sparkles} />
          <div className="sentiment-content">
            <div className="sentiment-donut"><div><strong><bdi>66</bdi></strong><span>از ۱۰۰</span></div></div>
            <div className="sentiment-copy"><Badge tone="positive">تمایل مثبت</Badge><h3>فضای بازار حمایت‌کننده است</h3><p>امتیاز بالاتر از ۶۰ نشان‌دهنده برتری نسبی اخبار مثبت در نمونه نمایشی است.</p></div>
          </div>
          <div className="sentiment-breakdown">
            <div><span><i className="dot-positive" />مثبت</span><strong><bdi>55%</bdi></strong></div>
            <div><span><i className="dot-neutral" />خنثی</span><strong><bdi>25%</bdi></strong></div>
            <div><span><i className="dot-negative" />منفی</span><strong><bdi>20%</bdi></strong></div>
          </div>
        </Card>

        <Card className="calendar-card">
          <CardHeader title="تقویم رویدادهای مهم" subtitle="ساعت‌ها و پیش‌بینی‌ها صرفاً نمونه رابط کاربری‌اند" icon={CalendarClock} action={<Badge tone="neutral">به وقت محلی</Badge>} />
          <div className="event-list">
            {economicEvents.map((event) => (
              <div className="event-row" key={`${event.time}-${event.title}`}>
                <div className="event-time"><bdi>{event.time}</bdi><span><bdi>{event.country}</bdi></span></div>
                <div className="event-title"><strong>{event.title}</strong><div className="event-importance" aria-label={`اهمیت ${event.importance} از 3`}>{[1, 2, 3].map((level) => <i key={level} className={level <= event.importance ? 'filled' : ''} />)}</div></div>
                <div className="event-numbers"><span>پیش‌بینی <bdi>{event.forecast}</bdi></span><small>قبلی <bdi>{event.previous}</bdi></small></div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="all-news-card">
        <div className="news-list-header">
          <div><h2>جریان اخبار طلا</h2><p>{filteredNews.length.toLocaleString('fa-IR')} خبر نمایشی برای بررسی</p></div>
          <div className="news-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جست‌وجو در اخبار..." aria-label="جست‌وجو در اخبار" /></div>
        </div>
        <div className="news-filter-row">
          <span><SlidersHorizontal size={15} /> فیلتر اثر:</span>
          <div className="news-filters">{filters.map((item) => <button type="button" key={item.id} className={filter === item.id ? 'active' : ''} onClick={() => setFilter(item.id)}>{item.label}</button>)}</div>
        </div>
        <div className="full-news-list">
          {filteredNews.map((news) => (
            <button className="full-news-row" type="button" key={news.id} onClick={() => onSelectNews(news)}>
              <div className={`full-news-icon news-${news.sentiment}`}>
                {news.sentiment === 'positive' ? <ArrowUpLeft size={21} /> : news.sentiment === 'negative' ? <ArrowDownLeft size={21} /> : <BarChart3 size={21} />}
              </div>
              <div className="full-news-content">
                <div className="full-news-meta"><Badge tone={news.sentiment === 'positive' ? 'positive' : news.sentiment === 'negative' ? 'negative' : 'neutral'}>{news.sentimentLabel}</Badge><span>{news.category}</span><i /> <span>{news.impact}</span></div>
                <h3>{news.title}</h3>
                <p>{news.summary}</p>
                <small>{news.source} · {news.time}</small>
              </div>
              <ChevronLeft size={20} className="news-chevron" />
            </button>
          ))}
          {!filteredNews.length && <div className="empty-state"><Search size={28} /><h3>خبری پیدا نشد</h3><p>عبارت جست‌وجو یا فیلتر را تغییر دهید.</p><button type="button" className="secondary-button" onClick={() => { setFilter('all'); setQuery(''); }}>پاک کردن فیلترها</button></div>}
        </div>
      </Card>
    </div>
  );
}

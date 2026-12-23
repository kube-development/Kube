import { Badge } from '../components/atoms/Badge';

interface PlaceholderPageProps {
  title: string;
  storyCode: string;
  description: string;
  accent?: 'success' | 'warning' | 'neutral';
}

export function PlaceholderPage({
  title,
  storyCode,
  description,
  accent = 'neutral',
}: PlaceholderPageProps) {
  return (
    <section className="kube-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <h1 style={{ fontSize: '20px', fontWeight: 700 }}>{title}</h1>
        <Badge tone={accent}>
          <span className="mono-ltr">{storyCode}</span>
        </Badge>
      </div>
      <p style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>{description}</p>
      <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
        دامنه فعال: انبار لوازم خانگی آقای ارشدی (اقلامی مانند یخچال سایدبای‌ساید اسنوا، ماشین لباسشویی پاکشوما و اجاق گاز اخوان).
      </p>
    </section>
  );
}
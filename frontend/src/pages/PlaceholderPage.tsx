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
    <section className="kube-card kube-placeholder-card">
      <div className="kube-placeholder-card__header">
        <h1 className="kube-card__title">{title}</h1>
        <Badge tone={accent}>
          <span className="mono-ltr">{storyCode}</span>
        </Badge>
      </div>
      <p className="kube-card__text">{description}</p>
      <p className="kube-card__meta">
        دامنه فعال: انبار لوازم خانگی آقای ارشدی (اقلامی مانند یخچال سایدبای‌ساید اسنوا، ماشین لباسشویی پاکشوما و اجاق گاز اخوان).
      </p>
    </section>
  );
}
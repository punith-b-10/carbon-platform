import { useParams, Link } from 'react-router-dom';
import { useAsync } from '../hooks';
import { educationService } from '../services/index';
import { Card, LoadingSpinner, EmptyState, BadgePill } from '../components/ui/LoadingSpinner';
import { formatDate } from '../utils';

export default function ArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: article, loading, error } = useAsync(
    () => educationService.getArticle(slug!),
    [slug]
  );

  if (loading) {
    return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  }

  if (error || !article) {
    return (
      <EmptyState
        icon="📄"
        title="Article not found"
        description="This article may have been removed."
        action={<Link to="/education" className="text-primary-600 hover:underline text-sm">← Back to Education</Link>}
      />
    );
  }

  // Simple markdown-like rendering for content
  const renderContent = (content: string) => {
    const sections = content.split('\n\n');
    return sections.map((section, i) => {
      if (section.startsWith('## ')) {
        return (
          <h2 key={i} className="text-xl font-bold text-foreground mt-6 mb-3">
            {section.slice(3)}
          </h2>
        );
      }
      if (section.startsWith('# ')) {
        return (
          <h1 key={i} className="text-2xl font-bold text-foreground mt-6 mb-3">
            {section.slice(2)}
          </h1>
        );
      }
      if (section.startsWith('- ')) {
        const items = section.split('\n').filter(l => l.startsWith('- '));
        return (
          <ul key={i} className="list-disc list-inside space-y-1.5 text-foreground leading-relaxed my-3">
            {items.map((item, j) => (
              <li key={j} className="text-muted-foreground">{item.slice(2)}</li>
            ))}
          </ul>
        );
      }
      return (
        <p key={i} className="text-foreground leading-relaxed my-3">
          {section}
        </p>
      );
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <Link
          to="/education"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          ← Back to Education
        </Link>

        <div className="flex items-center gap-3 mb-4">
          <BadgePill label={article.category} color="#16A34A" />
          <span className="text-sm text-muted-foreground">{article.read_time_minutes} min read</span>
          <span className="text-sm text-muted-foreground">{formatDate(article.published_at)}</span>
        </div>

        <h1 className="text-3xl font-bold text-foreground leading-tight">{article.title}</h1>
        <p className="text-lg text-muted-foreground mt-3 leading-relaxed">{article.excerpt}</p>
      </div>

      <Card className="p-6 lg:p-8">
        <article aria-label={article.title} className="prose-like">
          {article.content ? renderContent(article.content) : (
            <p className="text-muted-foreground">Full content coming soon.</p>
          )}
        </article>
      </Card>

      {article.tags && article.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <span className="text-sm text-muted-foreground">Tags:</span>
          {article.tags.map(tag => (
            <BadgePill key={tag} label={tag} />
          ))}
        </div>
      )}

      <div className="border-t border-border pt-6">
        <Link
          to="/education"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
        >
          ← Read more articles
        </Link>
      </div>
    </div>
  );
}

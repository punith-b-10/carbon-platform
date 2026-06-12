import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAsync } from '../hooks';
import { educationService } from '../services/index';
import { Card, LoadingSpinner, EmptyState, BadgePill } from '../components/ui/LoadingSpinner';

const CATEGORIES = [
  { value: '', label: 'All Topics' },
  { value: 'climate', label: '🌍 Climate' },
  { value: 'food', label: '🥗 Food' },
  { value: 'transport', label: '🚗 Transport' },
  { value: 'energy', label: '⚡ Energy' },
];

export default function EducationPage() {
  const [category, setCategory] = useState('');

  const { data: articles, loading, error } = useAsync(
    () => educationService.getArticles(category || undefined),
    [category]
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Learn</h1>
        <p className="text-muted-foreground mt-1">Articles, guides and tips for a sustainable life</p>
      </div>

      {/* Hero card */}
      <Card className="p-6 eco-gradient text-white overflow-hidden relative">
        <div className="relative z-10">
          <p className="text-white/80 text-sm font-medium mb-1">Featured</p>
          <h2 className="text-xl font-bold mb-2">Understanding Your Carbon Footprint</h2>
          <p className="text-white/80 text-sm mb-4 max-w-sm">
            Discover what makes up your footprint and the actions that have the biggest impact.
          </p>
          <Link
            to="/education/understanding-carbon-footprint"
            className="inline-flex items-center gap-2 px-4 py-2 bg-white text-primary-700 font-semibold text-sm rounded-xl hover:bg-white/90 transition-colors"
          >
            Read Article →
          </Link>
        </div>
        <div className="absolute right-0 top-0 text-[120px] opacity-10 leading-none" aria-hidden="true">
          🌍
        </div>
      </Card>

      {/* Category filter */}
      <div className="flex gap-2 flex-wrap" role="group" aria-label="Filter by category">
        {CATEGORIES.map(cat => (
          <button
            key={cat.value}
            onClick={() => setCategory(cat.value)}
            aria-pressed={category === cat.value}
            className={`
              px-3.5 py-1.5 rounded-full text-sm font-medium transition-all
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
              ${category === cat.value
                ? 'bg-primary-600 text-white shadow-sm'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'}
            `}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Articles grid */}
      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : error ? (
        <EmptyState icon="⚠️" title="Failed to load articles" description={error} />
      ) : !articles || articles.length === 0 ? (
        <EmptyState icon="📚" title="No articles yet" description="Check back soon for new sustainability content." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {articles.map(article => (
            <Link
              key={article.id}
              to={`/education/${article.slug}`}
              className="group"
              aria-label={`Read: ${article.title}`}
            >
              <Card className="p-5 h-full flex flex-col gap-3 hover:shadow-md transition-shadow group-focus-visible:ring-2 group-focus-visible:ring-primary-500">
                <div className="flex items-center justify-between">
                  <BadgePill label={article.category} color="#16A34A" />
                  <span className="text-xs text-muted-foreground">
                    {article.read_time_minutes} min read
                  </span>
                </div>

                <div className="flex-1">
                  <h3 className="font-semibold text-foreground leading-snug group-hover:text-primary-600 transition-colors">
                    {article.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed line-clamp-3">
                    {article.excerpt}
                  </p>
                </div>

                {article.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {article.tags.slice(0, 3).map(tag => (
                      <BadgePill key={tag} label={tag} />
                    ))}
                  </div>
                )}

                <p className="text-xs text-muted-foreground">
                  {new Date(article.published_at).toLocaleDateString('en-GB', {
                    day: 'numeric', month: 'short', year: 'numeric'
                  })}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

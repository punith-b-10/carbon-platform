import type { Request, Response, NextFunction } from 'express';
import { getDatabase, dbGet, dbAll } from '../db/database';
import { createError } from '../middleware/errorHandler';
import type { EducationArticle } from '../types';

export function getArticles(req: Request, res: Response, next: NextFunction): void {
  try {
    const db = getDatabase();
    const { category } = req.query;
    const articles = category
      ? dbAll<EducationArticle>(db, 'SELECT id,title,slug,excerpt,category,read_time_minutes,tags,published_at FROM education_articles WHERE category=? ORDER BY published_at DESC', category)
      : dbAll<EducationArticle>(db, 'SELECT id,title,slug,excerpt,category,read_time_minutes,tags,published_at FROM education_articles ORDER BY published_at DESC');
    res.json({ success: true, data: { articles: articles.map(a => ({ ...a, tags: JSON.parse(a.tags as unknown as string) })) } });
  } catch (err) { next(err); }
}

export function getArticleBySlug(req: Request, res: Response, next: NextFunction): void {
  try {
    const db = getDatabase();
    const article = dbGet<EducationArticle>(db, 'SELECT * FROM education_articles WHERE slug=?', req.params.slug);
    if (!article) return next(createError('Article not found', 404));
    res.json({ success: true, data: { article: { ...article, tags: JSON.parse(article.tags as unknown as string) } } });
  } catch (err) { next(err); }
}

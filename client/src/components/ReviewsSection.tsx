import { useState } from 'react';
import { CheckCircle, Star } from 'lucide-react';
import { Review, User } from '../types';

interface ReviewsSectionProps {
  reviews: Review[];
  user: User | null;
  onAddReview: (dto: {
    name: string;
    rating: number;
    title: string;
    comment: string;
  }) => Promise<void>;
}

export function ReviewsSection({
  reviews,
  user,
  onAddReview,
}: ReviewsSectionProps) {
  const [name, setName] = useState(user?.name || '');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2 || comment.trim().length < 5) {
      setError('Please provide a title and at least 5 characters for your review.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await onAddReview({
        name: (user?.name || name || 'Verified Shopper').trim(),
        rating,
        title: title.trim(),
        comment: comment.trim(),
      });
      setTitle('');
      setComment('');
      setRating(5);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="reviews-section" id="reviews">
      <div>
        <h2 style={{ marginTop: 0, marginBottom: 16 }}>
          Customer Reviews ({reviews.length})
        </h2>
        {reviews.map((rev) => (
          <article className="review-card" key={rev.id}>
            <div className="review-header">
              <div className="review-author">
                <div
                  className="avatar-circle"
                  style={{ background: rev.avatarColor || '#6366f1' }}
                >
                  {rev.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                    {rev.name}
                    {rev.verified && (
                      <CheckCircle size={14} color="var(--success)" />
                    )}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                    {rev.date}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 2, color: 'var(--warning)' }}>
                {Array.from({ length: rev.rating }).map((_, idx) => (
                  <Star key={idx} size={14} fill="currentColor" />
                ))}
              </div>
            </div>

            <h4 style={{ margin: '0 0 6px' }}>{rev.title}</h4>
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
              {rev.comment}
            </p>
          </article>
        ))}
      </div>

      <div
        className="review-card"
        style={{ alignSelf: 'start', position: 'sticky', top: 88 }}
      >
        <h3 style={{ marginTop: 0 }}>Write a Review</h3>
        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          {!user && (
            <div className="form-group">
              <label htmlFor="review-name">Your Name</label>
              <input
                id="review-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ali Hassan"
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="review-rating">Rating</label>
            <select
              id="review-rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
            >
              <option value={5}>5 Stars — Excellent</option>
              <option value={4}>4 Stars — Very Good</option>
              <option value={3}>3 Stars — Good</option>
              <option value={2}>2 Stars — Fair</option>
              <option value={1}>1 Star — Poor</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="review-title">Review Title</label>
            <input
              id="review-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Summarize your experience"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="review-comment">Comment</label>
            <textarea
              id="review-comment"
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share what you liked about the product or delivery..."
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Post Review'}
          </button>
        </form>
      </div>
    </section>
  );
}

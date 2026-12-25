import React, { useMemo, useState } from 'react';
import { Lightbulb, Mail, MessageSquarePlus, Phone, Star, ThumbsUp, MapPin } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SuggestionCategory } from '../types';
import { GlassCard } from '../components/ui/GlassCard';
import { MagneticButton } from '../components/ui/MagneticButton';

const SUGGESTION_CATEGORIES: SuggestionCategory[] = [
  'New Dish Request',
  'Service Speed',
  'Hygiene & Quality',
  'Pricing & Offers',
  'App Experience',
  'Other',
];

export const ReviewsPage: React.FC = () => {
  const { user, menu, reviews, suggestions, addReview, addSuggestion, toggleSuggestionVote } =
    useStore();

  const [tab, setTab] = useState<'reviews' | 'suggestions'>('reviews');

  // Review form state
  const [authorName, setAuthorName] = useState(user?.name || '');
  const [itemId, setItemId] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');

  // Suggestion form state
  const [sugAuthor, setSugAuthor] = useState(user?.name || '');
  const [sugCategory, setSugCategory] = useState<SuggestionCategory>('New Dish Request');
  const [sugTitle, setSugTitle] = useState('');
  const [sugDetails, setSugDetails] = useState('');

  const avgRating = useMemo(() => {
    if (!reviews.length) return 0;
    return reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
  }, [reviews]);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    addReview({
      itemId: itemId || undefined,
      authorName: authorName || 'Campus Student',
      rating,
      comment,
    });
    setComment('');
    setRating(5);
  };

  const handleSuggestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sugTitle.trim() || !sugDetails.trim()) return;
    addSuggestion({
      authorName: sugAuthor || 'Anonymous Student',
      category: sugCategory,
      title: sugTitle,
      details: sugDetails,
    });
    setSugTitle('');
    setSugDetails('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-accent uppercase tracking-[0.18em] text-[#FF7138]">
            Honest Campus Feedback
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-[-0.02em] text-white mt-1">
            Reviews & Suggestions
          </h1>
          <p className="text-sm text-slate-400 mt-2 max-w-2xl">
            Every rating on Canteen Queue comes strictly from real submitted reviews — zero pre-filled
            or fake scores. Share your dining experience or suggest improvements.
          </p>
        </div>

        {/* Real Summary Pill */}
        <GlassCard className="px-5 py-3 flex items-center gap-4 shrink-0">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Real Average</div>
            <div className="font-display font-bold text-2xl text-white flex items-center gap-1.5">
              {reviews.length > 0 ? (
                <>
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                  {avgRating.toFixed(1)}
                </>
              ) : (
                <span className="text-base text-slate-400">No ratings yet</span>
              )}
            </div>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Total</div>
            <div className="font-display font-bold text-lg text-[#FF7138]">
              {reviews.length} rev • {suggestions.length} sug
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Tabs */}
      <div className="inline-flex p-1 rounded-xl glass border border-white/10">
        <button
          onClick={() => setTab('reviews')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-accent font-semibold transition-all ${
            tab === 'reviews' ? 'bg-[#FF7138] text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Star className="w-3.5 h-3.5" />
          Student Reviews ({reviews.length})
        </button>
        <button
          onClick={() => setTab('suggestions')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-accent font-semibold transition-all ${
            tab === 'suggestions' ? 'bg-[#FF7138] text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          Suggestions ({suggestions.length})
        </button>
      </div>

      {tab === 'reviews' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Submit Review Form */}
          <GlassCard neon className="lg:col-span-5 p-6 h-fit">
            <div className="flex items-center gap-2 mb-4">
              <MessageSquarePlus className="w-5 h-5 text-[#FF7138]" />
              <h2 className="font-display font-bold text-lg text-white">Write a Review</h2>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Your Name</label>
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]/60"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Dish (Optional)</label>
                <select
                  value={itemId}
                  onChange={(e) => setItemId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111420] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]/60"
                >
                  <option value="">General Canteen Experience</option>
                  {menu.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Your Rating</label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1 transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= (hoverRating || rating)
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs text-slate-400 ml-2">{rating} / 5</span>
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Your Review</label>
                <textarea
                  required
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share honest thoughts about food taste, waiting time, or service..."
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]/60 resize-none"
                />
              </div>

              <MagneticButton type="submit" className="w-full">
                Publish Review
              </MagneticButton>
            </form>
          </GlassCard>

          {/* Reviews List + Distribution */}
          <div className="lg:col-span-7 space-y-5">
            {reviews.length > 0 && (
              <GlassCard className="p-5 space-y-2">
                <div className="text-xs font-accent font-semibold text-slate-300 mb-2">
                  Rating Breakdown
                </div>
                {[5, 4, 3, 2, 1].map((s) => {
                  const count = reviews.filter((r) => r.rating === s).length;
                  const pct = (count / reviews.length) * 100;
                  return (
                    <div key={s} className="flex items-center gap-3 text-xs">
                      <span className="w-8 text-slate-400">{s}★</span>
                      <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#FF7138]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-slate-300">{count}</span>
                    </div>
                  );
                })}
              </GlassCard>
            )}

            {reviews.length === 0 ? (
              <GlassCard className="p-12 text-center">
                <Star className="w-9 h-9 text-slate-600 mx-auto mb-3" />
                <h3 className="font-display font-semibold text-xl text-white">
                  No reviews yet — be the first!
                </h3>
                <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
                  We don’t display fake reviews or pre-filled ratings. Submit your honest feedback
                  using the form on the left.
                </p>
              </GlassCard>
            ) : (
              reviews.map((rev) => (
                <GlassCard key={rev.id} className="p-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-sm text-white">{rev.authorName}</div>
                      <div className="text-[11px] text-slate-400">
                        {rev.itemName ? `Dish: ${rev.itemName}` : 'General Canteen'} •{' '}
                        {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </div>
                    </div>
                    <div className="inline-flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">{rev.comment}</p>
                </GlassCard>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Submit Suggestion Form */}
          <GlassCard neon className="lg:col-span-5 p-6 h-fit">
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="w-5 h-5 text-[#FF7138]" />
              <h2 className="font-display font-bold text-lg text-white">Share a Suggestion</h2>
            </div>
            <form onSubmit={handleSuggestionSubmit} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Your Name (Optional)</label>
                <input
                  type="text"
                  value={sugAuthor}
                  onChange={(e) => setSugAuthor(e.target.value)}
                  placeholder="Leave blank to post anonymously"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]/60"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Category</label>
                <select
                  value={sugCategory}
                  onChange={(e) => setSugCategory(e.target.value as SuggestionCategory)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111420] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]/60"
                >
                  {SUGGESTION_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Short Title</label>
                <input
                  type="text"
                  required
                  value={sugTitle}
                  onChange={(e) => setSugTitle(e.target.value)}
                  placeholder="e.g. Add sugar-free cold coffee option"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]/60"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Details</label>
                <textarea
                  required
                  rows={4}
                  value={sugDetails}
                  onChange={(e) => setSugDetails(e.target.value)}
                  placeholder="Tell us what would make the campus canteen better..."
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]/60 resize-none"
                />
              </div>

              <MagneticButton type="submit" className="w-full">
                Submit Suggestion
              </MagneticButton>
            </form>
          </GlassCard>

          {/* Suggestions List */}
          <div className="lg:col-span-7 space-y-4">
            {suggestions.length === 0 ? (
              <GlassCard className="p-12 text-center">
                <Lightbulb className="w-9 h-9 text-slate-600 mx-auto mb-3" />
                <h3 className="font-display font-semibold text-xl text-white">
                  No suggestions yet
                </h3>
                <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
                  Request a new dish, suggest faster pickup flows, or flag an issue — others can
                  upvote your idea here.
                </p>
              </GlassCard>
            ) : (
              [...suggestions]
                .sort((a, b) => b.votes - a.votes)
                .map((s) => (
                  <GlassCard key={s.id} className="p-5 flex items-start justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-[#FF7138]/15 border border-[#FF7138]/30 text-[10px] font-accent font-semibold text-[#FF7138]">
                          {s.category}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 text-slate-400">
                          {s.status}
                        </span>
                      </div>
                      <h3 className="font-display font-semibold text-base text-white">{s.title}</h3>
                      <p className="text-xs text-slate-300 leading-relaxed">{s.details}</p>
                      <div className="text-[11px] text-slate-500">
                        By {s.authorName} •{' '}
                        {new Date(s.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </div>
                    </div>

                    <button
                      onClick={() => toggleSuggestionVote(s.id)}
                      className={`shrink-0 flex flex-col items-center justify-center min-w-[54px] py-2 px-2 rounded-xl border transition-all ${
                        s.votedByMe
                          ? 'bg-[#FF7138]/20 border-[#FF7138]/60 text-[#FF7138]'
                          : 'bg-white/[0.03] border-white/10 text-slate-300 hover:border-[#FF7138]/40'
                      }`}
                    >
                      <ThumbsUp className="w-4 h-4 mb-0.5" />
                      <span className="text-xs font-bold">{s.votes}</span>
                    </button>
                  </GlassCard>
                ))
            )}
          </div>
        </div>
      )}

      {/* Direct Connect Section */}
      <GlassCard className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-lg text-white">Direct Campus Connect</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Need immediate help with an order or bulk event catering? Reach out directly.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <a
            href="mailto:hello@queuebit.campus.edu"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-slate-200 hover:border-[#FF7138]/50 hover:text-white transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-[#FF7138]" />
            hello@queuebit.campus.edu
          </a>
          <a
            href="tel:+912055508192"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-slate-200 hover:border-[#FF7138]/50 hover:text-white transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-[#35D8FF]" />
            +91 20 5550 8192
          </a>
          <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-[#9166FF]" />
            Central Food Court, Block B
          </span>
        </div>
      </GlassCard>
    </div>
  );
};

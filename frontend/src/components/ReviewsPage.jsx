import React, { useState, useEffect, useRef } from 'react';
import { Star, Upload, Image as ImageIcon, X, AlertTriangle, CheckCircle2, User, ThumbsUp, Loader2, ZoomIn, MessageSquare, Filter, Building2, MapPin, ExternalLink, Sparkles, MoreVertical, Edit3, Trash2, Check } from 'lucide-react';
import { getTranslation } from '../data/translations';
import { getSiteReviews, submitSiteReview, updateSiteReview, deleteSiteReview } from '../services/reviewService';

export default function ReviewsPage({ 
  sites = [], 
  initialSiteId = 'all', 
  currentUser, 
  setToast, 
  currentLanguage = 'en',
  onSelectSite
}) {
  const [selectedSiteId, setSelectedSiteId] = useState(initialSiteId || 'all');
  const [reviewsData, setReviewsData] = useState({ reviews: [], averageRating: 0, totalReviews: 0, ratingBreakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } });

  // Review Form State
  const [formSiteId, setFormSiteId] = useState(initialSiteId !== 'all' ? initialSiteId : (sites[0]?.id || 'konark-sun-temple'));
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [userName, setUserName] = useState(currentUser?.name || '');
  const [comment, setComment] = useState('');
  const [isIssueReported, setIsIssueReported] = useState(false);
  const [issueCategory, setIssueCategory] = useState('Maintenance & Cleanliness');
  const [imagePreview, setImagePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeLightboxImg, setActiveLightboxImg] = useState(null);

  // Card Options & Inline Editing State
  const [openMenuId, setOpenMenuId] = useState(null);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editComment, setEditComment] = useState('');
  const [editRating, setEditRating] = useState(5);
  const [isUpdating, setIsUpdating] = useState(false);

  const fileInputRef = useRef(null);
  const t = getTranslation(currentLanguage, 'reviewsPage');

  // Close three dots dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.rvp-menu-wrapper')) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Synchronize when initialSiteId prop changes
  useEffect(() => {
    if (initialSiteId) {
      setSelectedSiteId(initialSiteId);
      if (initialSiteId !== 'all') {
        setFormSiteId(initialSiteId);
      }
    }
  }, [initialSiteId]);

  // Load reviews when selectedSiteId changes
  useEffect(() => {
  const loadReviews = async () => {
    try {
      const data = await getSiteReviews(selectedSiteId);

      setReviewsData(
        data || {
          reviews: [],
          averageRating: 0,
          totalReviews: 0,
          ratingBreakdown: {},
        }
      );
    } catch (error) {
      console.error("Error loading reviews:", error);

      setReviewsData({
        reviews: [],
        averageRating: 0,
        totalReviews: 0,
        ratingBreakdown: {},
      });
    }
  };

  loadReviews();
}, [selectedSiteId]);

  // Handle Image Upload
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target.result);
      setIsIssueReported(true);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Submit Review Handler
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      if (setToast) setToast({ message: "Please select a star rating (1 to 5 stars) for your review.", type: 'info' });
      return;
    }
    if (!comment.trim()) {
      if (setToast) setToast({ message: t.errEmptyComment || "Please write your experience or feedback.", type: 'info' });
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await submitSiteReview({
        siteId: formSiteId,
        rating,
        comment,
        issueReported: isIssueReported || !!imagePreview,
        issueCategory: isIssueReported ? issueCategory : '',
        imageUrl: imagePreview,
        userName: userName.trim() || currentUser?.name || 'Heritage Explorer'
      });

      if (result.success) {
        if (selectedSiteId === 'all' || selectedSiteId === formSiteId) {
          const data = await getSiteReviews(selectedSiteId);
          setReviewsData(data);
        } else {
          setSelectedSiteId(formSiteId);
        }

        // Reset form
        setComment('');
        setImagePreview(null);
        setIsIssueReported(false);
        setRating(0);
        if (fileInputRef.current) fileInputRef.current.value = '';

        if (setToast) {
          setToast({
            message: t.submitSuccessToast || "Thank you! Your experience & review has been published.",
            type: 'success'
          });
        }
      }
    } catch (err) {
      console.error("Error submitting review:", err);
      if (setToast) {
        setToast({ message: t.submitErrToast || "Could not submit review. Please try again.", type: 'info' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Edit Review Handlers
  const handleStartEdit = (review) => {
    setEditingReviewId(review.id);
    setEditComment(review.comment);
    setEditRating(review.rating);
    setOpenMenuId(null);
  };

  const handleSaveEdit = async (reviewId) => {
    if (!editComment.trim()) {
      if (setToast) setToast({ message: "Review comment cannot be empty.", type: 'info' });
      return;
    }

    setIsUpdating(true);
    try {
      await updateSiteReview(reviewId, {
        comment: editComment,
        rating: editRating
      });

      // Refresh reviews data
      setReviewsData(getSiteReviews(selectedSiteId));
      setEditingReviewId(null);

      if (setToast) {
        setToast({ message: "Review updated successfully!", type: 'success' });
      }
    } catch (err) {
      console.error("Error updating review:", err);
      if (setToast) setToast({ message: "Could not update review. Please try again.", type: 'info' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async (reviewId) => {
    try {
      await deleteSiteReview(reviewId);
      setReviewsData(getSiteReviews(selectedSiteId));
      setOpenMenuId(null);
      if (setToast) {
        setToast({ message: "Review deleted.", type: 'info' });
      }
    } catch (err) {
      console.error("Error deleting review:", err);
    }
  };

  const {
  reviews = [],
  averageRating = 0,
  totalReviews = 0,
  ratingBreakdown = {},
} = reviewsData || {};
  const currentSiteObject = sites.find(s => s.id === selectedSiteId);

  return (
    <div className="rvp-page-wrapper">
      <div className="container">

        {/* Page Header Banner */}
        <div className="rvp-header-banner">
          <div className="rvp-header-tag">
            <MessageSquare size={16} />
            <span>{t.tag || "VISITOR REVIEWS & EXPERIENCES"}</span>
          </div>
          <h1 className="rvp-header-title">
            {t.title1 || "Heritage Experiences &"} <span className="text-gradient-saffron">{t.title2 || "Visitor Reviews"}</span>
          </h1>
          <p className="rvp-header-subtitle">
            {t.subtitle || "Explore authentic traveler ratings, reviews, and site maintenance photos reported by global visitors across India's sacred monuments."}
          </p>
        </div>

        {/* Monument Filter Selector Bar */}
        <div className="rvp-filter-bar">
          <div className="rvp-filter-label">
            <Filter size={18} />
            <span>{t.filterLabel || "Select Monument to View Reviews:"}</span>
          </div>
          <select 
            value={selectedSiteId} 
            onChange={(e) => {
              const val = e.target.value;
              setSelectedSiteId(val);
              if (val !== 'all') setFormSiteId(val);
            }} 
            className="rvp-select-input"
          >
            <option value="all">{t.allMonumentsOption || "🌟 All Monuments & Heritage Sites"} ({sites.length})</option>
            {sites.map((site) => (
              <option key={site.id} value={site.id}>
                🛕 {site.name} ({site.state})
              </option>
            ))}
          </select>
        </div>

        {/* Active Site Context Banner if Specific Site Selected */}
        {currentSiteObject && (
          <div className="rvp-site-info-banner">
            <div className="rvp-site-info-content">
              <h3 className="rvp-site-info-name">{currentSiteObject.name}</h3>
              <p className="rvp-site-info-loc">📍 {currentSiteObject.location} • {currentSiteObject.architectureStyle}</p>
            </div>
            {onSelectSite && (
              <button 
                className="rvp-view-details-btn" 
                onClick={() => onSelectSite(currentSiteObject)}
              >
                <span>{t.viewSpecsBtn || "View Full Monument Specs"}</span>
                <ExternalLink size={14} />
              </button>
            )}
          </div>
        )}

        {/* Grid Layout for Rating Summary & Review Form */}
        <div className="rvp-main-grid">
          
          {/* Left Column: Rating Summary Box */}
          <div className="rvp-summary-card">
            <h3 className="rvp-section-heading">{t.overallScoreTitle || "Overall Visitor Rating"}</h3>
            
            <div className="rvp-score-container">
              <div className="rvp-big-score">{totalReviews > 0 ? averageRating.toFixed(1) : '0.0'}</div>
              <div className="rvp-stars-row">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star} 
                    size={22} 
                    className={(totalReviews > 0 && star <= Math.round(averageRating)) ? "rvp-star-filled" : "rvp-star-empty"}
                  />
                ))}
              </div>
              <div className="rvp-total-badge">
                {t.basedOnText || "Based on"} {totalReviews} {t.visitorReviewsText || "visitor reviews"}
              </div>
            </div>

            {/* Star Distribution Progress Bars */}
            <div className="rvp-breakdown-list">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = ratingBreakdown?.[star] || 0;
                const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
                return (
                  <div key={star} className="rvp-bar-row">
                    <span className="rvp-bar-label">{star} ★</span>
                    <div className="rvp-bar-track">
                      <div className="rvp-bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="rvp-bar-count">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Write a Review Form */}
          <div className="rvp-form-card">
            <h3 className="rvp-section-heading">✍️ {t.writeReviewTitle || "Write Your Visitor Review"}</h3>
            <p className="rvp-form-sub">
              {t.writeReviewSub || "Share your travel experience, crowd conditions, best visiting hours, or report site issues."}
            </p>

            <form onSubmit={handleSubmitReview} className="rvp-form-body">
              
              {/* Select Monument to Review */}
              <div className="rvp-field-group">
                <label className="rvp-field-label">{t.selectMonumentLabel || "Monument Being Reviewed:"}</label>
                <select 
                  value={formSiteId} 
                  onChange={(e) => setFormSiteId(e.target.value)}
                  className="rvp-input-select"
                >
                  {sites.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.state})
                    </option>
                  ))}
                </select>
              </div>

              {/* Interactive Star Selection */}
              <div className="rvp-field-group">
                <label className="rvp-field-label">{t.yourRatingLabel || "Your Overall Rating:"}</label>
                <div className="rvp-star-picker">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="rvp-star-picker-btn"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star 
                        size={28} 
                        className={(hoverRating || rating) >= star ? "rvp-star-filled-interactive" : "rvp-star-empty-interactive"} 
                      />
                    </button>
                  ))}
                  <span className="rvp-star-text-badge">
                    {rating === 5 && " Excellent (5 Stars)"}
                    {rating === 4 && " Very Good (4 Stars)"}
                    {rating === 3 && " Average (3 Stars)"}
                    {rating === 2 && " Needs Improvement (2 Stars)"}
                    {rating === 1 && " Poor Experience (1 Star)"}
                    {rating === 0 && " (Click stars to rate 1-5)"}
                  </span>
                </div>
              </div>

              {/* Reviewer Name */}
              <div className="rvp-field-group">
                <label className="rvp-field-label">{t.reviewerNameLabel || "Your Name:"}</label>
                <input 
                  type="text" 
                  value={userName} 
                  onChange={(e) => setUserName(e.target.value)} 
                  placeholder={t.reviewerNamePlaceholder || "e.g. Ananya Sharma"} 
                  className="rvp-input-text"
                />
              </div>

              {/* Comment Text Area */}
              <div className="rvp-field-group">
                <label className="rvp-field-label">{t.commentLabel || "Your Experience & Review:"}</label>
                <textarea 
                  value={comment} 
                  onChange={(e) => setComment(e.target.value)} 
                  placeholder={t.commentPlaceholder || "Share your travel experience, crowd conditions, best visiting hours, or tips for future heritage travelers..."} 
                  rows={3} 
                  className="rvp-textarea"
                  required
                />
              </div>

              {/* Optional Issue Photo Upload */}
              <div className="rvp-field-group">
                <label className="rvp-field-label">
                  <AlertTriangle size={15} style={{ color: '#D97706', display: 'inline', marginRight: '4px' }} />
                  {t.uploadPhotoLabel || "Report Site Condition / Upload Photo (Optional):"}
                </label>

                <input 
                  type="file" 
                  ref={fileInputRef} 
                  accept="image/*" 
                  onChange={handleImageChange} 
                  style={{ display: 'none' }} 
                />

                {!imagePreview ? (
                  <button 
                    type="button" 
                    onClick={() => fileInputRef.current?.click()} 
                    className="rvp-upload-btn"
                  >
                    <Upload size={18} />
                    <span>{t.uploadBtnText || "Upload Photo showing Issue / Cleanliness / State"}</span>
                  </button>
                ) : (
                  <div className="rvp-image-preview-wrapper">
                    <img src={imagePreview} alt="Condition Photo Preview" className="rvp-preview-img" />
                    <div className="rvp-preview-overlay">
                      <span className="rvp-preview-badge">📷 Condition Photo</span>
                      <button 
                        type="button" 
                        onClick={handleRemoveImage} 
                        className="rvp-remove-img-btn"
                        title="Remove Photo"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="rvp-form-actions">
                <button 
                  type="submit" 
                  disabled={isSubmitting || !comment.trim()} 
                  className="rvp-submit-btn"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      <span>{t.submittingText || "Submitting Review..."}</span>
                    </>
                  ) : (
                    <>
                      <ThumbsUp size={18} />
                      <span>{t.submitBtnText || "Submit Experience & Review"}</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>

        </div>

        {/* Bottom Section: Existing Reviews List */}
        <div className="rvp-reviews-list-section">
          <div className="rvp-list-header">
            <h3 className="rvp-list-title">
              <span>💬 {t.recentReviewsTitle || "Recent Visitor Experiences & Reports"} ({reviews.length})</span>
            </h3>
            <span className="rvp-active-filter-badge">
              Filter: {selectedSiteId === 'all' ? 'All Monuments' : currentSiteObject?.name}
            </span>
          </div>

          {reviews.length === 0 ? (
            <div className="rvp-empty-box">
              <p>{t.noReviewsYet || "No reviews added for this monument yet. Be the first traveler to share your experience!"}</p>
            </div>
          ) : (
            <div className="rvp-reviews-grid">
              {reviews.map((rev) => (
                <div key={rev.id} className="rvp-review-card">
                  
                  {/* Card Header */}
                  <div className="rvp-card-header">
                    <div className="rvp-user-info">
                      <div className="rvp-avatar-circle">
                        <User size={18} />
                      </div>
                      <div>
                        <div className="rvp-user-name">{rev.userName}</div>
                        <div className="rvp-review-meta">
                          <span>{rev.date}</span>
                          {rev.isEdited && <span className="rvp-edited-tag">(edited {rev.editedDate})</span>}
                          {selectedSiteId === 'all' && (
                            <span className="rvp-monument-tag">🛕 {rev.siteName}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      {/* Stars Badge */}
                      <div className="rvp-stars-badge">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star 
                            key={s} 
                            size={14} 
                            className={s <= rev.rating ? "rvp-star-filled" : "rvp-star-empty"}
                          />
                        ))}
                      </div>

                      {/* Three Dots Menu Icon */}
                      <div className="rvp-menu-wrapper" style={{ position: 'relative' }}>
                        <button 
                          type="button" 
                          className="rvp-three-dots-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(openMenuId === rev.id ? null : rev.id);
                          }}
                          title="Options"
                          aria-label="Review Options"
                        >
                          <MoreVertical size={18} />
                        </button>

                        {/* Dropdown Options */}
                        {openMenuId === rev.id && (
                          <div className="rvp-dropdown-menu">
                            <button 
                              type="button" 
                              className="rvp-dropdown-item"
                              onClick={() => handleStartEdit(rev)}
                            >
                              <Edit3 size={14} />
                              <span>Edit Comment</span>
                            </button>
                            <button 
                              type="button" 
                              className="rvp-dropdown-item rvp-dropdown-item-danger"
                              onClick={() => handleDelete(rev.id)}
                            >
                              <Trash2 size={14} />
                              <span>Delete Review</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Comment Body or Inline Edit Mode */}
                  {editingReviewId === rev.id ? (
                    <div className="rvp-inline-edit-box">
                      <div style={{ marginBottom: '0.5rem' }}>
                        <label className="rvp-field-label" style={{ fontSize: '0.8rem' }}>Edit Rating:</label>
                        <div className="rvp-star-picker" style={{ gap: '0.2rem', marginTop: '0.2rem' }}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              type="button"
                              key={s}
                              onClick={() => setEditRating(s)}
                              className="rvp-star-picker-btn"
                            >
                              <Star 
                                size={20} 
                                className={s <= editRating ? "rvp-star-filled-interactive" : "rvp-star-empty-interactive"} 
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div style={{ marginBottom: '0.75rem' }}>
                        <label className="rvp-field-label" style={{ fontSize: '0.8rem' }}>Edit Comment:</label>
                        <textarea
                          value={editComment}
                          onChange={(e) => setEditComment(e.target.value)}
                          rows={3}
                          className="rvp-textarea"
                          style={{ fontSize: '0.88rem', padding: '0.6rem' }}
                        />
                      </div>

                      <div className="rvp-edit-actions">
                        <button
                          type="button"
                          className="rvp-btn-cancel"
                          onClick={() => setEditingReviewId(null)}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          className="rvp-btn-save"
                          onClick={() => handleSaveEdit(rev.id)}
                          disabled={isUpdating || !editComment.trim()}
                        >
                          {isUpdating ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                          <span>Save Changes</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="rvp-review-comment">{rev.comment}</p>
                  )}

                  {/* Issue Photo Attachment if Present */}
                  {rev.imageUrl && (
                    <div className="rvp-issue-attachment">
                      <div className="rvp-issue-header">
                        <AlertTriangle size={14} style={{ color: '#D97706' }} />
                        <span>{t.reportedCondition || "Reported Site Condition Photo"} ({rev.issueCategory || 'General'})</span>
                      </div>

                      <div 
                        className="rvp-thumbnail-box" 
                        onClick={() => setActiveLightboxImg(rev.imageUrl)}
                        title="Click to inspect photo in full screen"
                      >
                        <img src={rev.imageUrl} alt="Site Condition Report" className="rvp-thumbnail-img" />
                        <div className="rvp-thumbnail-overlay">
                          <ZoomIn size={20} />
                          <span>Inspect Photo</span>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Lightbox Viewer for Full-Screen Condition Photos */}
      {activeLightboxImg && (
        <div className="rvp-lightbox-backdrop" onClick={() => setActiveLightboxImg(null)}>
          <div className="rvp-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button className="rvp-lightbox-close" onClick={() => setActiveLightboxImg(null)}>
              <X size={22} />
            </button>
            <img src={activeLightboxImg} alt="Enlarged Condition Photo" className="rvp-lightbox-img" />
          </div>
        </div>
      )}

    </div>
  );
}

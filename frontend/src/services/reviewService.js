/**
 * YATREE - Review & Experience Service Module
 * Decoupled frontend service layer for visitor reviews, ratings, and site condition reports.
 * 
 * Backend developers can later replace getSiteReviews() and submitSiteReview() 
 * with real API endpoints (e.g., fetch('/api/v1/reviews?siteId=...'))
 */

import { INITIAL_MOCK_REVIEWS } from '../data/mockReviews';
import { HERITAGE_SITES } from '../data/heritageData';
import { supabase } from '../supabase';

// In-Memory Temporary State Store (Resets on page refresh, NO localStorage or database)
let reviewsStore = [...INITIAL_MOCK_REVIEWS];

/**
 * Gets reviews and calculated rating summary for a given siteId or all sites.
 * @param {string} siteId - ID of the heritage site, or 'all' for all sites
 * @returns {Object} { reviews, averageRating, totalReviews, ratingBreakdown }
 */
export async function getSiteReviews(siteId = 'all') {
  let query = supabase
    .from('reviews')
    .select('*')
    .order('created_at', { ascending: false });

  // If a specific heritage site is requested, find its name
  if (siteId !== 'all' && siteId) {
    const targetSite = HERITAGE_SITES.find((s) => s.id === siteId);

    if (targetSite) {
      query = query.eq('site_name', targetSite.name);
    }
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching reviews:', error);
    throw error;
  }

  // Convert Supabase data into the format your UI already expects
  const reviews = data.map((review) => ({
    id: review.id,
    siteId: review.site_name,
    siteName: review.site_name,
    userName: review.user_name,
    date: new Date(review.created_at).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }),
    rating: review.rating,
    comment: review.review,
    imageUrl: review.img_url,
  }));

  const totalReviews = reviews.length;

  if (totalReviews === 0) {
    return {
      reviews: [],
      averageRating: 0,
      totalReviews: 0,
      ratingBreakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    };
  }

  const sumRating = reviews.reduce((acc, r) => acc + (r.rating || 5), 0);
  const averageRating = (sumRating / totalReviews).toFixed(1);

  const ratingBreakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

  reviews.forEach((r) => {
    const star = Math.min(5, Math.max(1, Math.round(r.rating || 5)));
    ratingBreakdown[star] = (ratingBreakdown[star] || 0) + 1;
  });

  return {
    reviews,
    averageRating: parseFloat(averageRating),
    totalReviews,
    ratingBreakdown,
  };
}

/**
 * Submits a new visitor review.
 * Stores strictly in temporary in-memory array.
 * @param {Object} reviewData - { siteId, rating, comment, issueReported, issueCategory, imageUrl, userName }
 * @returns {Promise<Object>} { success: true, newReview: Object, summary: Object }
 */
export async function submitSiteReview({ siteId, rating, comment, issueReported = false, issueCategory = '', imageUrl = null, userName = '' }) {
  // Simulate mock API network delay (500ms)
  await new Promise((resolve) => setTimeout(resolve, 500));

  const targetSite = HERITAGE_SITES.find(s => s.id === siteId);
  const siteName = targetSite ? targetSite.name : 'Indian Heritage Site';

  const { data, error } = await supabase
  .from('reviews')
  .insert([
    {
      site_name: siteName,
      user_name: userName.trim() || 'Heritage Explorer',
      rating: Number(rating),
      review: comment.trim(),
      img_url: imageUrl || null,
    },
  ])
  .select()
  .single();

if (error) {
  console.error('Error submitting review:', error);
  throw error;
}
  return {
  success: true,
  newReview: data,
  summary: await getSiteReviews(siteId),
};
}

/**
 * Updates an existing review comment and rating in temporary in-memory store.
 * @param {string} reviewId - ID of the review to update
 * @param {Object} updateFields - { comment, rating }
 * @returns {Promise<Object>} { success: boolean, updatedReview: Object }
 */
export async function updateSiteReview(reviewId, { comment, rating }) {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const reviewIndex = reviewsStore.findIndex((r) => r.id === reviewId);
  if (reviewIndex === -1) {
    throw new Error("Review not found");
  }

  reviewsStore[reviewIndex] = {
    ...reviewsStore[reviewIndex],
    comment: comment !== undefined ? comment.trim() : reviewsStore[reviewIndex].comment,
    rating: rating !== undefined ? Number(rating) : reviewsStore[reviewIndex].rating,
    isEdited: true,
    editedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  };

  return {
    success: true,
    updatedReview: reviewsStore[reviewIndex]
  };
}

/**
 * Deletes a review from the in-memory store.
 * @param {string} reviewId 
 * @returns {Promise<Object>} { success: boolean }
 */
export async function deleteSiteReview(reviewId) {
  await new Promise((resolve) => setTimeout(resolve, 300));

  reviewsStore = reviewsStore.filter((r) => r.id !== reviewId);

  return { success: true };
}


import { supabase } from '../supabase';

// Get recently viewed places
export const getRecentlyViewed = async () => {
  try {
    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser();

    if (userError || !user) {
      console.log('No logged-in user');
      return [];
    }

    const { data, error } = await supabase
      .from('recently_viewed')
      .select('*')
      .eq('user_id', user.id)
      .order('viewed_at', { ascending: false })
      .limit(8);

    if (error) {
      console.error('Error getting recently viewed:', error);
      return [];
    }

    // Convert Supabase column names to the format used by the UI
    return (data || []).map((place) => ({
      id: place.place_id,
      name: place.place_name,
      image: place.image,
      location: place.location,
      viewed_at: place.viewed_at
    }));
  } catch (error) {
    console.error('Error getting recently viewed:', error);
    return [];
  }
};


// Add a place to recently viewed
export const addRecentlyViewed = async (place) => {
  try {
    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser();

    if (userError || !user) {
      console.error('User is not logged in');
      return [];
    }

    const { error } = await supabase
      .from('recently_viewed')
      .upsert(
        {
          user_id: user.id,
          place_id: String(place.id),
          place_name: place.name,
          image: place.image,
          location: place.location,
          viewed_at: new Date().toISOString(),
        },
        {
          onConflict: 'user_id,place_id'
        }
      );

    if (error) {
      console.error('Error saving recently viewed:', error);
      return [];
    }

    // Tell the UI that the data has changed
    window.dispatchEvent(new Event('recentlyViewedUpdated'));

    return getRecentlyViewed();
  } catch (error) {
    console.error('Error saving recently viewed:', error);
    return [];
  }
};
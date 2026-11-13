import React, { useState, useMemo } from 'react';
import { MapPin, Star, Clock, CheckCircle2, ShoppingBag, Search, Sparkles, Filter, X, ArrowRight, ShieldCheck } from 'lucide-react';
import { DESTINATIONS } from '../data/hotels';

export default function MarketplaceSection({ items = [] }) {
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Booking Modal State
  const [activeBookingItem, setActiveBookingItem] = useState(null);
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().split('T')[0]);
  const [ticketsCount, setTicketsCount] = useState(2);
  const [bookingSuccess, setBookingSuccess] = useState(null);

  const categories = [
    'All',
    'Tours & Guides',
    'Water Sports',
    'Artisans & Crafts',
    'Cultural Events',
    'Food & Dining',
    'Nature & Wildlife'
  ];

  // Filtered Marketplace Items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchLocation = selectedLocation === 'All' || item.location.toLowerCase() === selectedLocation.toLowerCase();
      const matchCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchSearch = !searchQuery.trim() || 
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());

      return matchLocation && matchCategory && matchSearch;
    });
  }, [items, selectedLocation, selectedCategory, searchQuery]);

  const handleBookSubmit = (e) => {
    e.preventDefault();
    const totalPrice = activeBookingItem.price * ticketsCount;
    setBookingSuccess({
      id: `EX-${Math.floor(100000 + Math.random() * 900000)}`,
      title: activeBookingItem.title,
      location: activeBookingItem.location,
      date: bookingDate,
      tickets: ticketsCount,
      totalPrice
    });
  };

  return (
    <section id="location-marketplace" className="py-12 bg-[#fffdf5] border-t border-amber-900/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Title Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-100 text-orange-800 border border-orange-200 text-xs font-bold mb-3">
            <ShoppingBag className="w-4 h-4 text-orange-600" />
            Location-Wise Experience Marketplace
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#3a1805] tracking-tight">
            Discover Local Experiences & Activities
          </h2>
          <p className="mt-2 text-sm text-amber-950/70 leading-relaxed">
            Enhance your stay with verified local temple guides, coastal water sports, artisan filigree workshops, and street food tours across top destinations.
          </p>
        </div>

        {/* Location Selector Tabs */}
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-4 scrollbar-none mb-6">
          {DESTINATIONS.map((dest) => {
            const isActive = selectedLocation === dest;
            return (
              <button
                key={dest}
                onClick={() => setSelectedLocation(dest)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'bg-[#3a1805] text-white shadow-md shadow-[#3a1805]/20 ring-2 ring-orange-500'
                    : 'bg-white text-[#3a1805] border border-amber-200 hover:bg-amber-100/60'
                }`}
              >
                <MapPin className={`w-3.5 h-3.5 ${isActive ? 'text-orange-400' : 'text-amber-700'}`} />
                {dest === 'All' ? 'All Locations' : dest}
              </button>
            );
          })}
        </div>

        {/* Search & Category Filter Bar */}
        <div className="bg-white rounded-2xl p-4 border border-amber-200/80 shadow-sm mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-700/60" />
            <input
              type="text"
              placeholder="Search tours, jet ski, guides..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#fffdf5] border border-amber-200 rounded-xl text-xs font-medium text-[#2b1103] focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-orange-600 text-white'
                    : 'bg-amber-100/60 text-[#3a1805] hover:bg-amber-200/60'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between mb-6 text-xs text-amber-900/80 font-medium">
          <span>
            Showing <strong className="text-[#3a1805] font-bold">{filteredItems.length}</strong> location experiences
            {selectedLocation !== 'All' && ` in ${selectedLocation}`}
          </span>
        </div>

        {/* Marketplace Grid */}
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-amber-200/80 overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col group"
              >
                {/* Image Container */}
                <div className="relative h-48 overflow-hidden bg-amber-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>

                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="px-2.5 py-1 rounded-full bg-[#3a1805]/90 backdrop-blur text-amber-200 text-[10px] font-bold flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-orange-400" />
                      {item.location}
                    </span>
                    {item.badge && (
                      <span className="px-2.5 py-1 rounded-full bg-orange-600 text-white text-[10px] font-bold">
                        {item.badge}
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur px-2 py-0.5 rounded-lg text-xs font-bold text-[#3a1805] flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {item.rating} ({item.reviewsCount})
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="text-[10px] font-bold text-orange-700 uppercase tracking-wider mb-1">
                      {item.category} • {item.duration}
                    </div>
                    <h3 className="font-bold text-sm text-[#3a1805] line-clamp-2 group-hover:text-orange-600 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-amber-950/70 mt-1 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {item.included && item.included.length > 0 && (
                    <div className="bg-amber-50 rounded-xl p-2.5 border border-amber-200/60 text-[11px] space-y-1">
                      <div className="font-semibold text-[#3a1805] flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Includes:
                      </div>
                      <p className="text-amber-900/80 truncate">
                        {item.included.slice(0, 2).join(' • ')}
                      </p>
                    </div>
                  )}

                  {/* Price & Action */}
                  <div className="pt-2 border-t border-amber-100 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-amber-800/70 block">Starting from</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-base font-bold text-[#3a1805]">₹{item.price}</span>
                        {item.originalPrice && (
                          <span className="text-xs text-amber-800/60 line-through">₹{item.originalPrice}</span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setActiveBookingItem(item);
                        setBookingSuccess(null);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-md shadow-orange-600/20 flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <span>Book Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center border border-amber-200 max-w-md mx-auto my-8">
            <ShoppingBag className="w-12 h-12 text-amber-400 mx-auto mb-3" />
            <h3 className="font-bold text-lg text-[#3a1805]">No Experiences Found</h3>
            <p className="text-xs text-amber-900/70 mt-1">
              Try switching your location filter to "All Locations" or clear your search term.
            </p>
            <button
              onClick={() => {
                setSelectedLocation('All');
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 bg-orange-600 text-white text-xs font-bold rounded-xl shadow-md"
            >
              Reset Filters
            </button>
          </div>
        )}

      </div>

      {/* Experience Booking Modal */}
      {activeBookingItem && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#fffdf5] rounded-3xl border border-amber-900/20 max-w-md w-full p-6 text-[#2b1103] shadow-2xl relative">
            <button
              onClick={() => setActiveBookingItem(null)}
              className="absolute top-4 right-4 p-2 rounded-xl text-amber-800 hover:bg-amber-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {!bookingSuccess ? (
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-orange-700 uppercase tracking-wider mb-1">
                  <MapPin className="w-4 h-4" />
                  {activeBookingItem.location} Experience
                </div>
                <h3 className="font-serif text-xl font-bold text-[#3a1805] pr-6">
                  {activeBookingItem.title}
                </h3>
                <p className="text-xs text-amber-900/80 mt-1">
                  {activeBookingItem.category} • {activeBookingItem.duration}
                </p>

                <form onSubmit={handleBookSubmit} className="mt-6 space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-[#3a1805] mb-1">Select Activity Date</label>
                    <input
                      type="date"
                      required
                      value={bookingDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full bg-white border border-amber-300 p-3 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#3a1805] mb-1">Number of Participants / Passes</label>
                    <select
                      value={ticketsCount}
                      onChange={(e) => setTicketsCount(Number(e.target.value))}
                      className="w-full bg-white border border-amber-300 p-3 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 font-medium"
                    >
                      <option value={1}>1 Participant (Solo)</option>
                      <option value={2}>2 Participants (Couple)</option>
                      <option value={3}>3 Participants</option>
                      <option value={4}>4 Participants (Family)</option>
                      <option value={5}>5+ Group Booking</option>
                    </select>
                  </div>

                  <div className="bg-amber-100/60 p-4 rounded-2xl border border-amber-200 space-y-2">
                    <div className="flex justify-between font-medium">
                      <span>Rate per person:</span>
                      <span>₹{activeBookingItem.price}</span>
                    </div>
                    <div className="flex justify-between font-bold text-sm text-[#3a1805] pt-2 border-t border-amber-200">
                      <span>Total Amount:</span>
                      <span className="text-orange-700 text-base">₹{activeBookingItem.price * ticketsCount}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow-lg shadow-orange-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Confirm Experience Booking
                  </button>
                </form>
              </div>
            ) : (
              <div className="text-center py-4 space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#3a1805]">Booking Confirmed!</h3>
                <p className="text-xs text-amber-950/80">
                  Your pass for <strong className="text-[#3a1805]">{bookingSuccess.title}</strong> in {bookingSuccess.location} has been successfully generated.
                </p>

                <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 text-xs text-left space-y-1.5 font-medium">
                  <div><span className="text-amber-800 font-bold">Booking ID:</span> {bookingSuccess.id}</div>
                  <div><span className="text-amber-800 font-bold">Date:</span> {bookingSuccess.date}</div>
                  <div><span className="text-amber-800 font-bold">Passes:</span> {bookingSuccess.tickets} Person(s)</div>
                  <div><span className="text-amber-800 font-bold">Amount Paid:</span> ₹{bookingSuccess.totalPrice}</div>
                </div>

                <button
                  onClick={() => {
                    setActiveBookingItem(null);
                    setBookingSuccess(null);
                  }}
                  className="w-full py-3 bg-[#3a1805] text-amber-200 font-bold rounded-xl shadow-md cursor-pointer"
                >
                  Done
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </section>
  );
}

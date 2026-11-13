import React, { useState } from 'react';
import { BookmarkCheck, Calendar, MapPin, ExternalLink, ShieldCheck, CheckCircle2, XCircle, Clock, Trash2 } from 'lucide-react';

export default function MyBookingsPage({ bookings = [], onDeleteBooking }) {
  const [filterTab, setFilterTab] = useState('upcoming'); // 'upcoming' | 'completed' | 'cancelled'

  const filteredBookings = bookings.filter((b) => {
    if (filterTab === 'upcoming') return b.status !== 'Cancelled' && b.status !== 'Completed';
    if (filterTab === 'completed') return b.status === 'Completed';
    if (filterTab === 'cancelled') return b.status === 'Cancelled';
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
      <div className="bg-[#fffdf5] rounded-3xl border border-amber-200 p-6 sm:p-8 shadow-xl text-[#2b1103]">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-200 pb-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold mb-2">
              <BookmarkCheck className="w-4 h-4 text-orange-600" />
              Centralized Travel Dashboard
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3a1805]">
              My Bookings & Reservations
            </h2>
            <p className="text-xs text-amber-950/75 mt-1">
              View provider status, entry QR codes, directions, and cancellation rules across your Indian travels.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 bg-amber-100/60 p-1 rounded-2xl border border-amber-200 shrink-0">
            {['upcoming', 'completed', 'cancelled'].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilterTab(tab)}
                className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                  filterTab === tab
                    ? 'bg-[#3a1805] text-white shadow-md'
                    : 'text-[#3a1805] hover:bg-amber-200/50'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Bookings List */}
        {filteredBookings.length > 0 ? (
          <div className="space-y-4">
            {filteredBookings.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-amber-200 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 text-[10px] font-bold uppercase">
                      {b.subCategory || b.category}
                    </span>
                    <span className="text-xs font-mono font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                      ID: {b.id}
                    </span>
                    <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                      b.payment_status === 'paid' || b.status === 'Paid / Confirmed'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      {b.payment_status === 'paid' ? '✓ PAID / CONFIRMED' : (b.status || 'Confirmed')}
                    </span>
                  </div>

                  <h3 className="font-serif text-lg font-bold text-[#3a1805]">{b.itemTitle || b.title}</h3>

                  <div className="flex flex-wrap gap-4 text-xs text-amber-900/80 font-medium">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-orange-600" /> {b.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-orange-600" /> {b.date} {b.timeSlot && `(${b.timeSlot})`}
                    </span>
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Provider: {b.providerName || 'Veda Partner'}
                    </span>
                    {b.payment_provider && (
                      <span className="flex items-center gap-1 font-bold text-emerald-700">
                        Method: {b.payment_provider === 'stripe' ? 'Stripe Test Mode' : b.payment_provider}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-amber-100">
                  <div className="text-left md:text-right">
                    <span className="text-[10px] text-amber-900/60 block uppercase font-bold">Total Paid</span>
                    <span className="font-serif text-xl font-bold text-orange-800">
                      ₹{(Number(b.amount_paid || b.totalAmount || b.totalPrice) || 0).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {b.officialUrl && (
                      <a
                        href={b.officialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-md flex items-center gap-1"
                      >
                        <span>Official Ticket</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}

                    {onDeleteBooking && (
                      <button
                        onClick={() => onDeleteBooking(b.id)}
                        className="p-2 rounded-xl bg-red-100 hover:bg-red-200 text-red-700 transition-colors cursor-pointer"
                        title="Remove Record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center border border-amber-200 max-w-md mx-auto my-6">
            <BookmarkCheck className="w-12 h-12 text-amber-400 mx-auto mb-3" />
            <h3 className="font-bold text-lg text-[#3a1805]">No {filterTab} bookings</h3>
            <p className="text-xs text-amber-900/70 mt-1">
              Reservations and tickets will automatically appear here once booked.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}

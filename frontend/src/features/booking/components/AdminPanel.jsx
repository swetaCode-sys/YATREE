import React, { useState } from 'react';
import { X, Plus, Edit2, Trash2, Hotel, ShoppingBag, RotateCcw, Check, Sparkles, Landmark, Bus, Utensils, Stethoscope, Wrench } from 'lucide-react';
import { ALL_CITIES } from '../data/indiaLocations';

export default function AdminPanel({
  dataset = [],
  onSaveItem,
  onDeleteItem,
  onResetDefaults,
  onClose
}) {
  const [activeCategoryTab, setActiveCategoryTab] = useState('all');
  const [editingItem, setEditingItem] = useState(null);
  const [showItemModal, setShowItemModal] = useState(false);
  const [notification, setNotification] = useState('');

  const [form, setForm] = useState({
    id: null,
    title: '',
    category: 'stays',
    subCategory: 'Hotel',
    state: 'Rajasthan',
    city: 'Jaipur',
    price: 2999,
    priceUnit: 'per night',
    rating: 4.8,
    badge: 'Popular',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
    description: '',
    providerName: 'Veda Certified Partner',
    officialUrl: ''
  });

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 3000);
  };

  const filteredItems = dataset.filter((i) => activeCategoryTab === 'all' || i.category === activeCategoryTab);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setForm({
      id: null,
      title: '',
      category: 'stays',
      subCategory: 'Hotel',
      state: 'Rajasthan',
      city: 'Jaipur',
      price: 2999,
      priceUnit: 'per night',
      rating: 4.8,
      badge: 'New Listing',
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
      description: 'Clean description of service and offerings.',
      providerName: 'Veda Certified Partner',
      officialUrl: ''
    });
    setShowItemModal(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setForm({
      ...item,
      price: item.price?.amount ?? item.price,
      providerName: item.providerInfo?.providerName || item.providerName || 'Veda Partner',
      officialUrl: item.providerInfo?.officialUrl || item.officialUrl || ''
    });
    setShowItemModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formatted = {
      ...form,
      id: form.id || `item-${Date.now()}`,
      price: {
        amount: Number(form.price),
        currency: 'INR',
        unit: form.priceUnit || 'per unit'
      },
      rating: Number(form.rating),
      reviewsCount: form.reviewsCount || Math.floor(Math.random() * 200) + 30,
      providerInfo: {
        providerName: form.providerName || 'Veda Certified Partner',
        isOfficial: Boolean(form.officialUrl),
        isDemoProvider: !form.officialUrl,
        officialUrl: form.officialUrl || null
      },
      availability: {
        isSupportedOnline: true,
        statusText: form.officialUrl ? 'Official Website Redirection' : 'Veda Reservation Supported',
        slots: ['10:00 AM', '02:00 PM', '05:00 PM']
      }
    };

    onSaveItem(formatted);
    setShowItemModal(false);
    showToast(editingItem ? 'Item updated successfully!' : 'New listing created successfully!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#fffdf5] rounded-3xl border border-amber-900/20 shadow-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden text-[#2b1103]">
        
        {/* Header */}
        <div className="bg-[#3a1805] text-amber-50 p-6 flex items-center justify-between border-b border-orange-500/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-serif text-white flex items-center gap-2">
                Pan-India Admin Control Dashboard
              </h2>
              <p className="text-xs text-amber-200/80">Manage stays, transport, monuments, experiences, food, healthcare & local services</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-amber-200 hover:text-white rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Notification Toast */}
        {notification && (
          <div className="bg-emerald-600 text-white px-4 py-2 text-sm font-semibold flex items-center gap-2 justify-center">
            <Check className="w-4 h-4" />
            {notification}
          </div>
        )}

        {/* Control Bar */}
        <div className="p-4 bg-[#fdfbf7] border-b border-amber-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {['all', 'stays', 'monuments', 'transport', 'experiences', 'food', 'healthcare', 'services'].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategoryTab(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                  activeCategoryTab === cat
                    ? 'bg-[#3a1805] text-white shadow-md'
                    : 'bg-white text-[#3a1805] border border-amber-200 hover:bg-amber-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (window.confirm('Reset all listings back to Pan-India default dataset?')) {
                  onResetDefaults();
                  showToast('Restored Pan-India default dataset');
                }
              }}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-amber-300 hover:bg-amber-100 text-[#3a1805] flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Defaults
            </button>

            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-orange-600 hover:bg-orange-700 text-white shadow-md flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add New Listing
            </button>
          </div>
        </div>

        {/* List Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-amber-200 p-4 shadow-sm flex gap-4 items-center justify-between hover:shadow-md"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-20 h-20 rounded-xl object-cover bg-amber-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-orange-100 text-orange-800">
                      📍 {item.city || item.location}
                    </span>
                    <span className="text-xs text-orange-700 font-bold">
                      ₹{item.price?.amount ?? item.price}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-[#3a1805] truncate mt-1">{item.title}</h4>
                  <p className="text-xs text-amber-900/70 truncate">{item.subCategory} • {item.state}</p>
                </div>

                <div className="flex flex-col gap-2 shrink-0">
                  <button
                    onClick={() => handleOpenEdit(item)}
                    className="p-2 rounded-lg bg-amber-100 hover:bg-amber-200 text-[#3a1805] cursor-pointer"
                    title="Edit Item"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete "${item.title}"?`)) {
                        onDeleteItem(item.id);
                        showToast('Listing deleted');
                      }
                    }}
                    className="p-2 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 cursor-pointer"
                    title="Delete Item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#fdfbf7] border-t border-amber-200 flex items-center justify-between text-xs text-amber-900">
          <span>Total Listings: <strong>{dataset.length}</strong></span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#3a1805] text-amber-200 font-bold cursor-pointer"
          >
            Close Dashboard
          </button>
        </div>
      </div>

      {/* Add / Edit Form Modal */}
      {showItemModal && (
        <div className="fixed inset-0 z-60 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-[#fffdf5] rounded-3xl p-6 border border-amber-200 max-w-xl w-full max-h-[90vh] overflow-y-auto text-[#2b1103] shadow-2xl">
            <h3 className="text-lg font-bold font-serif mb-4 text-[#3a1805]">
              {editingItem ? 'Edit Pan-India Listing' : 'Add New Pan-India Listing'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Title / Name</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full bg-white border border-amber-300 p-2.5 rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full bg-white border border-amber-300 p-2.5 rounded-xl outline-none"
                  >
                    <option value="stays">Stays & Accommodation</option>
                    <option value="monuments">Monuments & Heritage</option>
                    <option value="transport">Transport (Train/Bus/Cab)</option>
                    <option value="experiences">Experiences & Fun</option>
                    <option value="food">Food & Dining</option>
                    <option value="healthcare">Healthcare & Doctors</option>
                    <option value="services">Local Services</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">Sub-Category</label>
                  <input
                    type="text"
                    value={form.subCategory}
                    onChange={(e) => setForm({ ...form, subCategory: e.target.value })}
                    className="w-full bg-white border border-amber-300 p-2.5 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">City</label>
                  <select
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full bg-white border border-amber-300 p-2.5 rounded-xl outline-none"
                  >
                    {ALL_CITIES.map((c) => (
                      <option key={c.name} value={c.name}>{c.name} ({c.state})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">State</label>
                  <input
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="w-full bg-white border border-amber-300 p-2.5 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full bg-white border border-amber-300 p-2.5 rounded-xl outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">Price Unit</label>
                  <input
                    type="text"
                    value={form.priceUnit}
                    onChange={(e) => setForm({ ...form, priceUnit: e.target.value })}
                    className="w-full bg-white border border-amber-300 p-2.5 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Official Provider Booking URL (Optional)</label>
                <input
                  type="text"
                  placeholder="https://official-booking-provider.com"
                  value={form.officialUrl}
                  onChange={(e) => setForm({ ...form, officialUrl: e.target.value })}
                  className="w-full bg-white border border-amber-300 p-2.5 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Image URL</label>
                <input
                  type="text"
                  required
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="w-full bg-white border border-amber-300 p-2.5 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Description</label>
                <textarea
                  rows="3"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-white border border-amber-300 p-2.5 rounded-xl outline-none"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowItemModal(false)}
                  className="px-4 py-2 rounded-xl bg-amber-100 text-[#3a1805] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-orange-600 text-white font-bold shadow-md"
                >
                  Save Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

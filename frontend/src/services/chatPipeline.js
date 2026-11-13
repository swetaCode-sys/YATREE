/**
 * VEDA Canonical Message Pipeline Client Service
 * 
 * Guarantees that ALL message actions (Send button, Enter key, Quick Actions,
 * "Generate Custom Itinerary", Camera Snaps, Follow-up buttons) flow through the
 * exact same backend conversation pipeline.
 */

export async function sendCanonicalMessage({ message, conversation = [], context = {}, userLocation = null }) {
  if (!message || typeof message !== 'string' || message.trim() === '') {
    throw new Error('Message text is required.');
  }

  const payloadContext = {
    destination: context.destination || 'Konark, Odisha',
    date: context.date || new Date().toISOString().split('T')[0],
    budget: context.budget || '₹2000',
    travellerType: context.travellerType || 'Family',
    foodPreference: context.foodPreference || 'Vegetarian',
    userLocation: userLocation ? { lat: userLocation.latitude, lng: userLocation.longitude } : null
  };

  const response = await fetch('/api/veda/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: message.trim(),
      conversation: conversation.map(m => ({ sender: m.sender, text: m.text })),
      context: payloadContext
    })
  });

  if (!response.ok) {
    throw new Error(`Server returned status ${response.status}`);
  }

  return await response.json();
}

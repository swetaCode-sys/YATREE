import React, { useState, useRef, useEffect } from 'react';
import { 
  Loader2, Compass, MapPin, Calendar, DollarSign, Users, RefreshCw, 
  ChevronRight, Utensils, Landmark, CloudSun, ShieldCheck, 
  Search, ArrowDown, X, Sparkles, Minimize2
} from 'lucide-react';
import VedaMessage from './veda/VedaMessage';
import VedaInput from './veda/VedaInput';
import { sendCanonicalMessage } from '../services/chatPipeline';
import { POPULAR_DESTINATIONS } from '../data/popularDestinations';
import '../styles/vedaStandaloneProduct.css';

export default function VedaStandaloneProduct({ initialSite = null, onMinimize = null }) {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  
  const initialDestName = initialSite?.name ? `${initialSite.name}, ${initialSite.location || ''}` : 'Konark Sun Temple, Odisha';

  // Destination Autocomplete State
  const [destInput, setDestInput] = useState(initialDestName);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredSuggestions, setFilteredSuggestions] = useState(POPULAR_DESTINATIONS);
  const [sugCategoryFilter, setSugCategoryFilter] = useState('All');
  const studioRef = useRef(null);

  const [tripContext, setTripContext] = useState({
    destination: initialDestName,
    budget: '₹2000',
    date: tomorrowStr,
    travellerType: 'Family',
    foodPreference: 'Vegetarian'
  });

  // Weather State
  const [weatherQuery, setWeatherQuery] = useState(initialSite?.name || 'Konark');
  const [weatherData, setWeatherData] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  // Smart Auto-Scroll State
  const [showScrollBottomBtn, setShowScrollBottomBtn] = useState(false);
  const chatBodyRef = useRef(null);

  // Update destination context if initialSite prop changes
  useEffect(() => {
    if (initialSite?.name) {
      const formatted = `${initialSite.name}, ${initialSite.location || ''}`;
      setDestInput(formatted);
      setTripContext(prev => ({ ...prev, destination: formatted }));
      setWeatherQuery(initialSite.name);
      fetchLiveWeather(initialSite.name);
    }
  }, [initialSite]);

  // Click-Outside Listener to Close Suggestions Dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (studioRef.current && !studioRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('pointerdown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('pointerdown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Welcome message
  useEffect(() => {
    const welcomeLoc = initialSite?.name ? `**${initialSite.name}**` : '**Konark Sun Temple, Taj Mahal, Amer Fort, Hampi, Puri, Varanasi, Qutub Minar**';

    setMessages([
      {
        id: 'msg_welcome',
        sender: 'bot',
        text: `### Welcome to VEDA AI Workspace
An intelligent, multilingual AI Travel Companion for natural-language trip planning, 1-day structured itineraries, landmark photo analysis, and smart replanning for Indian heritage monuments.

Ask VEDA AI anything about ${welcomeLoc}, or any Indian monument in any language!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);

    fetchLiveWeather(initialSite?.name || 'Konark');
  }, []);

  // Smart Container Auto-Scroll
  useEffect(() => {
    if (!chatBodyRef.current) return;
    const container = chatBodyRef.current;
    const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 150;
    if (isNearBottom) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
      setShowScrollBottomBtn(false);
    } else {
      setShowScrollBottomBtn(true);
    }
  }, [messages, isTyping]);

  const scrollToBottom = () => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTo({ top: chatBodyRef.current.scrollHeight, behavior: 'smooth' });
      setShowScrollBottomBtn(false);
    }
  };

  const filterDestinations = (query, categoryTag = 'All') => {
    let list = POPULAR_DESTINATIONS;
    if (categoryTag !== 'All') {
      list = list.filter(d => d.category.toLowerCase().includes(categoryTag.toLowerCase()));
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(d => 
        d.name.toLowerCase().includes(q) || 
        d.highlight.toLowerCase().includes(q) || 
        d.category.toLowerCase().includes(q) ||
        (d.region && d.region.toLowerCase().includes(q))
      );
    }
    return list;
  };

  const handleDestInputChange = (val) => {
    setDestInput(val);
    setTripContext(prev => ({ ...prev, destination: val }));
    setFilteredSuggestions(filterDestinations(val, sugCategoryFilter));
    setShowSuggestions(true);
  };

  const handleCategoryFilterChange = (catName) => {
    setSugCategoryFilter(catName);
    setFilteredSuggestions(filterDestinations(destInput, catName));
  };

  const handleClearDestInput = () => {
    setDestInput('');
    setTripContext(prev => ({ ...prev, destination: '' }));
    setFilteredSuggestions(filterDestinations('', sugCategoryFilter));
    setShowSuggestions(true);
  };

  const handleSelectSuggestion = (destObj) => {
    const name = typeof destObj === 'string' ? destObj : destObj.name;
    setDestInput(name);
    setTripContext(prev => ({ ...prev, destination: name }));
    setWeatherQuery(name.split(',')[0]);
    fetchLiveWeather(name.split(',')[0]);
    setShowSuggestions(false);
  };

  const fetchLiveWeather = async (rawLocationName) => {
    if (!rawLocationName || !rawLocationName.trim()) return;
    setWeatherLoading(true);
    try {
      const cleanLoc = rawLocationName.trim();

      // Step 1: Search Open-Meteo with count=10
      let geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanLoc)}&count=10&language=en`);
      let geo = await geoRes.json();

      // Step 2: Retry with ", India" if no result
      if ((!geo.results || geo.results.length === 0) && !cleanLoc.toLowerCase().includes('india')) {
        const retryRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanLoc + ', India')}&count=10&language=en`);
        const retryGeo = await retryRes.json();
        if (retryGeo.results && retryGeo.results.length > 0) {
          geo = retryGeo;
        }
      }

      if (geo.results && geo.results.length > 0) {
        let place = geo.results.find(r => 
          r.country_code === 'IN' || 
          (r.country && r.country.toLowerCase().includes('india'))
        );
        
        if (!place) {
          place = geo.results.find(r => r.name.toLowerCase() === cleanLoc.toLowerCase());
        }

        if (!place) {
          place = geo.results[0];
        }

        const wRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`);
        const wData = await wRes.json();
        
        const getWmoInfo = (code) => {
          if (code === 0) return { label: 'Clear Sky', icon: '☀️' };
          if (code === 1 || code === 2) return { label: 'Partly Cloudy', icon: '⛅' };
          if (code === 3) return { label: 'Overcast', icon: '☁️' };
          if (code === 45 || code === 48) return { label: 'Foggy', icon: '🌫️' };
          if (code >= 51 && code <= 55) return { label: 'Drizzle', icon: '🌦️' };
          if (code >= 61 && code <= 65) return { label: 'Rain', icon: '🌧️' };
          if (code >= 80 && code <= 82) return { label: 'Showers', icon: '🌧️' };
          if (code >= 95) return { label: 'Thunderstorm', icon: '⛈️' };
          return { label: 'Clear', icon: '🌤️' };
        };

        const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const daily = wData.daily || {};
        const forecastList = [];

        if (daily.time && daily.time.length > 0) {
          const count = Math.min(daily.time.length, 5);
          for (let i = 0; i < count; i++) {
            const dateObj = new Date(daily.time[i]);
            const dayName = i === 0 ? 'Today' : daysOfWeek[dateObj.getDay()];
            const info = getWmoInfo(daily.weather_code?.[i] ?? 0);
            forecastList.push({
              date: daily.time[i],
              dayName,
              maxTemp: daily.temperature_2m_max?.[i] != null ? `${Math.round(daily.temperature_2m_max[i])}°C` : '30°C',
              minTemp: daily.temperature_2m_min?.[i] != null ? `${Math.round(daily.temperature_2m_min[i])}°C` : '22°C',
              rainProb: daily.precipitation_probability_max?.[i] != null ? `${daily.precipitation_probability_max[i]}%` : '10%',
              condition: info.label,
              icon: info.icon
            });
          }
        }

        const currInfo = getWmoInfo(wData.current?.weather_code ?? 0);

        const regionStr = place.admin1 ? `, ${place.admin1}` : '';
        const countryStr = place.country ? `, ${place.country}` : '';
        const displayCity = `${place.name}${regionStr}${countryStr}`;

        setWeatherData({
          city: displayCity,
          temp: `${Math.round(wData.current?.temperature_2m || 28)}°C`,
          condition: currInfo.label,
          conditionIcon: currInfo.icon,
          maxTemp: `${Math.round(daily.temperature_2m_max?.[0] || 30)}°C`,
          minTemp: `${Math.round(daily.temperature_2m_min?.[0] || 22)}°C`,
          rainProb: `${daily.precipitation_probability_max?.[0] || 10}%`,
          wind: `${Math.round(wData.current?.wind_speed_10m || 12)} km/h`,
          humidity: `${wData.current?.relative_humidity_2m || 65}%`,
          forecast: forecastList
        });
      }
    } catch (e) {
      console.error("Weather fetch error", e);
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleSend = async (textToSend, customContext = null) => {
    if (!textToSend.trim() || isTyping) return;

    const userMsg = {
      id: `msg_user_${Date.now()}`,
      sender: 'user',
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    const activeContext = customContext || tripContext;

    try {
      const data = await sendCanonicalMessage({
        message: textToSend.trim(),
        conversation: messages,
        context: activeContext
      });

      if (data.isConfigError) {
        setMessages((prev) => [
          ...prev,
          {
            id: `msg_config_${Date.now()}`,
            sender: 'bot',
            isError: true,
            text: data.message || "VEDA AI setup is pending.",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      } else if (data.success) {
        setMessages((prev) => [
          ...prev,
          {
            id: `msg_bot_${Date.now()}`,
            sender: 'bot',
            text: data.message,
            responseData: data,
            isInterrupted: data.isInterrupted || false,
            generationStatus: data.generationStatus || 'completed',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      } else {
        throw new Error(data.message || 'API request failed');
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_err_${Date.now()}`,
          sender: 'bot',
          isError: true,
          isInterrupted: false,
          generationStatus: 'error',
          text: "Something went wrong while generating your response.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleContinueResponse = async (botMsg) => {
    if (isTyping) return;
    const continuePrompt = `Continue the previous response for ${tripContext.destination || 'the requested monument'} from exactly where you stopped. Do not repeat content that has already been generated. Start directly from the section or table row that was cut off and complete the rest.`;

    setIsTyping(true);
    try {
      const data = await sendCanonicalMessage({
        message: continuePrompt,
        conversation: messages,
        context: tripContext
      });

      if (data.success && data.message) {
        setMessages((prev) =>
          prev.map((m) => {
            if (m.id === botMsg.id) {
              const updatedText = m.text.trim() + "\n\n" + data.message.trim();
              const isStillInterrupted = Boolean(data.isInterrupted || data.generationStatus === 'interrupted');
              const finalStatus = isStillInterrupted ? 'interrupted' : 'completed';
              return {
                ...m,
                text: updatedText,
                isInterrupted: isStillInterrupted,
                generationStatus: finalStatus,
                responseData: {
                  ...m.responseData,
                  generationStatus: finalStatus,
                  isInterrupted: isStillInterrupted
                }
              };
            }
            return m;
          })
        );
      }
    } catch (err) {
      console.error("Continue response failed", err);
    } finally {
      setIsTyping(false);
    }
  };

  const handleRetryResponse = async (botMsg) => {
    if (isTyping) return;
    const botIdx = messages.findIndex((m) => m.id === botMsg.id);
    let prevUserText = "Plan a detailed 1-day itinerary.";
    if (botIdx > 0 && messages[botIdx - 1]?.sender === 'user') {
      prevUserText = messages[botIdx - 1].text;
    }

    setMessages((prev) => prev.filter((m) => m.id !== botMsg.id));
    handleSend(prevUserText);
  };

  const handleSendVision = async (imageBase64, promptText) => {
    if (!imageBase64 || isTyping) return;

    const userMsg = {
      id: `msg_user_${Date.now()}`,
      sender: 'user',
      text: promptText || "Analyze this travel image and identify the landmark.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const response = await fetch('/api/veda/vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: imageBase64,
          prompt: promptText
        })
      });

      const data = await response.json();

      if (data.success) {
        setMessages((prev) => [
          ...prev,
          {
            id: `msg_bot_${Date.now()}`,
            sender: 'bot',
            text: data.message,
            responseData: { type: 'image_analysis', data: data.data },
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      } else {
        throw new Error(data.message || "Vision analysis failed");
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_err_${Date.now()}`,
          sender: 'bot',
          isError: true,
          text: "Unable to complete image analysis at this time.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleStudioSubmit = (e) => {
    e.preventDefault();
    if (!tripContext.destination) return;
    const prompt = `Plan a detailed 1-day itinerary for ${tripContext.destination}. Travel Date: ${tripContext.date}, Budget: ${tripContext.budget}, Group Type: ${tripContext.travellerType}, Food Preference: ${tripContext.foodPreference}. Provide a timeline plan, estimated costs, local food, and shopping recommendations without excessive emojis.`;
    handleSend(prompt, tripContext);
  };

  const handleCopy = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `msg_welcome_${Date.now()}`,
        sender: 'bot',
        text: `### Conversation Reset\nWhere would you like VEDA AI to take you next? Select a destination or ask a question!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div className="veda-standalone-root">
      {/* Product Hero Banner */}
      <section className="veda-product-hero">
        <div className="container">
          <div className="veda-hero-badge">
            <ShieldCheck size={14} color="#D4AF37" />
            <span>VEDA AI WORKSPACE</span>
            <span className="veda-badge-divider">•</span>
            <span className="veda-badge-status">YOUR INTELLIGENT TRAVEL COMPANION</span>
          </div>
          
          <h1 className="veda-product-title">
            VEDA <span className="text-gradient-saffron">AI</span>
          </h1>
          <p className="veda-product-subtitle">
            An intelligent, multilingual AI travel companion for natural-language trip planning, 1-day structured itineraries, landmark photo analysis, and smart replanning.
          </p>
        </div>
      </section>

      {/* Main 2-Column Product Workspace */}
      <section className="container veda-workspace-section">
        <div className="veda-workspace-grid">
          
          {/* Left Column: Interactive Chatbot Workspace */}
          <div className="veda-chat-card" style={{ position: 'relative' }}>
            {/* Chat Header */}
            <div className="veda-chat-header">
              <div className="veda-chat-header-info">
                <div className="veda-avatar-lg">
                  <Landmark size={20} color="#FFFFFF" />
                </div>
                <div>
                  <div className="veda-chat-title">VEDA AI</div>
                  <div className="veda-chat-status">
                    <span className="veda-online-dot"></span> VEDA AI Active • Multilingual Voice Enabled
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <button onClick={handleClearChat} className="veda-btn-ghost" title="Clear Chat History">
                  <RefreshCw size={15} /> Clear
                </button>
                {onMinimize && (
                  <button onClick={onMinimize} className="veda-btn-ghost" title="Minimize Workspace to Floating Panel">
                    <Minimize2 size={15} /> Minimize
                  </button>
                )}
              </div>
            </div>

            {/* Quick Prompt Suggestions */}
            <div className="veda-suggestion-bar">
              <button onClick={() => handleSend("Plan a 1-day itinerary for Konark Sun Temple and Chandrabhaga Beach.")}>
                Konark Sun Temple
              </button>
              <button onClick={() => handleSend("Plan a 1-day trip to Puri Jagannath Temple and Golden Beach.")}>
                Puri Jagannath
              </button>
              <button onClick={() => handleSend("Tell me about the history and architecture of Amer Fort in Jaipur.")}>
                Explore Amer Fort
              </button>
              <button onClick={() => handleSend("What are the top ancient shrines and monuments in Hampi?")}>
                Hampi Monuments
              </button>
              <button onClick={() => handleSend("Plan a 1-day heritage guide to Qutub Minar in Delhi.")}>
                Qutub Minar Guide
              </button>
            </div>

            {/* Chat Body Container */}
            <div className="veda-standalone-chat-body" ref={chatBodyRef} style={{ overflowY: 'auto' }}>
              {messages.map((msg) => (
                <VedaMessage 
                  key={msg.id} 
                  msg={msg} 
                  onCopy={handleCopy} 
                  copiedId={copiedId} 
                  onSendQuickAction={(txt) => handleSend(txt)}
                  onContinue={(m) => handleContinueResponse(m)}
                  onRetry={(m) => handleRetryResponse(m)}
                />
              ))}

              {isTyping && (
                <div className="veda-msg-row veda-msg-bot">
                  <div className="veda-avatar veda-typing-avatar">
                    <Loader2 size={16} className="veda-spinner" color="#FFFFFF" />
                  </div>
                  <div className="veda-msg-bubble veda-typing-bubble">
                    <span className="veda-typing-text">VEDA AI is organizing your response...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Floating New Response Button */}
            {showScrollBottomBtn && (
              <button 
                onClick={scrollToBottom}
                style={{
                  position: 'absolute',
                  bottom: '70px',
                  right: '20px',
                  background: 'linear-gradient(135deg, #C85A17, #D97706)',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '9999px',
                  padding: '0.35rem 0.85rem',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  zIndex: 10
                }}
              >
                <ArrowDown size={14} /> New response
              </button>
            )}

            {/* Smart Replanning Toolbar */}
            {messages.length > 1 && !isTyping && (
              <div className="veda-standalone-replan">
                <span className="veda-replan-title">Modify Plan:</span>
                <button onClick={() => handleSend("Make this itinerary cheaper.")}>Make Cheaper</button>
                <button onClick={() => handleSend("Modify food to strictly vegetarian items only.")}>Veg Only</button>
                <button onClick={() => handleSend("Adjust timeline to minimize walking for senior citizens.")}>Less Walking</button>
                <button onClick={() => handleSend("What if it rains in the afternoon?")}>Rain Plan</button>
              </div>
            )}

            {/* Multimodal Composer Component with Voice Input */}
            <VedaInput 
              onSend={(txt) => handleSend(txt)} 
              onSendVision={(img, txt) => handleSendVision(img, txt)} 
              isTyping={isTyping} 
            />
          </div>

          {/* Right Column: Studio & Information Widgets */}
          <div className="veda-studio-sidebar">
            
            {/* Auto-Predict Destination Suggestion Studio */}
            <div className="veda-sidebar-card">
              <div className="veda-card-title">
                <Compass size={18} color="#C85A17" />
                <span>Destination Suggestion Studio</span>
              </div>
              
              <form onSubmit={handleStudioSubmit} className="veda-studio-form">
                
                {/* Autocomplete Destination Input */}
                <div className="veda-field-group veda-autocomplete-wrapper" ref={studioRef}>
                  <label><MapPin size={13} color="#C85A17" /> Destination (Auto-Predict)</label>

                  <div className="veda-input-icon-wrap">
                    <input 
                      type="text" 
                      value={destInput} 
                      onChange={(e) => handleDestInputChange(e.target.value)}
                      onFocus={() => setShowSuggestions(true)}
                      placeholder="Search Indian monuments, temples & forts..." 
                      required 
                    />
                    {destInput ? (
                      <button 
                        type="button" 
                        className="veda-input-clear-btn" 
                        onClick={handleClearDestInput}
                        title="Clear search text"
                      >
                        <X size={14} />
                      </button>
                    ) : (
                      <Search size={14} className="veda-input-search-icon" />
                    )}
                  </div>

                  {showSuggestions && (
                    <div className="veda-suggestions-dropdown">
                      {/* Filter Header Tabs */}
                      <div className="veda-sug-filter-bar">
                        {['All', 'UNESCO', 'Sacred', 'Forts', 'Odisha', 'Rajasthan'].map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            className={`veda-sug-tab ${sugCategoryFilter === cat ? 'active' : ''}`}
                            onClick={() => handleCategoryFilterChange(cat)}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>

                      <div className="veda-sug-list-container">
                        {filteredSuggestions.length > 0 ? (
                          filteredSuggestions.map((dest, idx) => (
                            <div 
                              key={idx} 
                              className="veda-suggestion-item"
                              onClick={() => handleSelectSuggestion(dest)}
                            >
                              <div className="veda-sug-name">
                                <span className="veda-sug-title">
                                  <MapPin size={13} className="veda-sug-pin-icon" />
                                  {dest.name}
                                </span>
                                <div className="veda-sug-badges">
                                  {dest.region && <span className="veda-sug-region">{dest.region}</span>}
                                  <span className="veda-sug-cat">{dest.category}</span>
                                </div>
                              </div>
                              <div className="veda-sug-highlight">{dest.highlight}</div>
                            </div>
                          ))
                        ) : (
                          <div className="veda-sug-empty">
                            No pre-listed heritage match found.
                          </div>
                        )}

                        {destInput.trim() && (
                          <div 
                            className="veda-suggestion-item veda-custom-search-item"
                            onClick={() => handleSelectSuggestion({ name: destInput })}
                          >
                            <div className="veda-sug-name">
                              <span className="veda-sug-title" style={{ color: '#C85A17' }}>
                                <Sparkles size={13} color="#C85A17" /> Plan Custom Trip to "{destInput}"
                              </span>
                              <span className="veda-sug-cat" style={{ background: '#FEF3C7', color: '#B45309' }}>Custom Input</span>
                            </div>
                            <div className="veda-sug-highlight">Auto-generate customized AI itinerary for this location</div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Calendar Input & Budget */}
                <div className="veda-field-row">
                  <div className="veda-field-group">
                    <label><Calendar size={13} /> Travel Date</label>
                    <input 
                      type="date" 
                      value={tripContext.date} 
                      onChange={(e) => setTripContext({ ...tripContext, date: e.target.value })}
                    />
                  </div>
                  <div className="veda-field-group">
                    <label><DollarSign size={13} /> Budget</label>
                    <input 
                      type="text" 
                      value={tripContext.budget} 
                      onChange={(e) => setTripContext({ ...tripContext, budget: e.target.value })}
                      placeholder="e.g. ₹2000" 
                    />
                  </div>
                </div>

                {/* Group Type & Food Pref */}
                <div className="veda-field-row">
                  <div className="veda-field-group">
                    <label><Users size={13} /> Group Type</label>
                    <select 
                      value={tripContext.travellerType} 
                      onChange={(e) => setTripContext({ ...tripContext, travellerType: e.target.value })}
                    >
                      <option value="Solo">Solo Traveller</option>
                      <option value="Couple">Couple</option>
                      <option value="Family">Family</option>
                      <option value="Seniors">Senior Citizens</option>
                      <option value="Friends">Friends Group</option>
                    </select>
                  </div>
                  <div className="veda-field-group">
                    <label><Utensils size={13} /> Food Pref</label>
                    <select 
                      value={tripContext.foodPreference} 
                      onChange={(e) => setTripContext({ ...tripContext, foodPreference: e.target.value })}
                    >
                      <option value="Vegetarian">Pure Veg</option>
                      <option value="Non-Vegetarian">Non-Veg Allowed</option>
                      <option value="Temple Prasadam">Temple Prasadam</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="btn veda-studio-btn">
                  Generate Custom Itinerary <ChevronRight size={16} />
                </button>
              </form>
            </div>

            {/* Weather Widget */}
            <div className="veda-sidebar-card veda-weather-card-sidebar">
              <div className="veda-card-title-row">
                <div className="veda-card-title">
                  <CloudSun size={18} color="#D97706" />
                  <span>Destination Weather</span>
                </div>
                <span className="veda-weather-badge">5-Day Forecast</span>
              </div>

              <div className="veda-weather-search">
                <input 
                  type="text" 
                  value={weatherQuery} 
                  onChange={(e) => setWeatherQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchLiveWeather(weatherQuery)}
                  placeholder="Enter location for live weather..." 
                />
                <button onClick={() => fetchLiveWeather(weatherQuery)} disabled={weatherLoading} title="Search weather">
                  {weatherLoading ? <Loader2 size={14} className="veda-spinner" /> : <Search size={14} />}
                </button>
              </div>

              {weatherData && (
                <div className="veda-weather-container">
                  {/* Current Day Hero Header */}
                  <div className="veda-weather-hero">
                    <div className="veda-weather-hero-top">
                      <div className="veda-weather-hero-temp-block">
                        <span className="veda-weather-hero-icon">{weatherData.conditionIcon || '🌤️'}</span>
                        <span className="veda-weather-hero-temp">{weatherData.temp}</span>
                      </div>
                      <div className="veda-weather-hero-loc">
                        <div className="veda-weather-city-name">{weatherData.city}</div>
                        <div className="veda-weather-condition-text">{weatherData.condition || 'Clear'}</div>
                      </div>
                    </div>
                    
                    <div className="veda-weather-hero-stats">
                      <span>High: <strong>{weatherData.maxTemp}</strong></span>
                      <span>•</span>
                      <span>Low: <strong>{weatherData.minTemp || weatherData.temp}</strong></span>
                      <span>•</span>
                      <span>Rain: <strong>{weatherData.rainProb}</strong></span>
                    </div>
                  </div>

                  {/* 5-Day Forecast Grid */}
                  {weatherData.forecast && weatherData.forecast.length > 0 && (
                    <div className="veda-forecast-section">
                      <div className="veda-forecast-header">5-Day Outlook</div>
                      <div className="veda-forecast-grid">
                        {weatherData.forecast.map((day, idx) => (
                          <div key={idx} className={`veda-forecast-day-card ${idx === 0 ? 'active-day' : ''}`}>
                            <div className="veda-fc-day">{day.dayName}</div>
                            <div className="veda-fc-icon" title={day.condition}>{day.icon}</div>
                            <div className="veda-fc-temps">
                              <span className="veda-fc-max">{day.maxTemp}</span>
                              <span className="veda-fc-min">{day.minTemp}</span>
                            </div>
                            <div className="veda-fc-rain">💧 {day.rainProb}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>

        </div>
      </section>
    </div>
  );
}

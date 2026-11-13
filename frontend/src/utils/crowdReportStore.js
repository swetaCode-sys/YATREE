// Central store for session-based crowd reports per site

const STORAGE_KEY = 'virasat_bharat_session_crowd_reports';

export const LEVEL_MAP = {
  not_crowded: {
    level: 'low',
    label: 'Low Crowd',
    percentage: 28,
    color: '#059669',
    bg: 'rgba(5, 150, 105, 0.85)'
  },
  moderate: {
    level: 'moderate',
    label: 'Moderate Crowd',
    percentage: 55,
    color: '#D97706',
    bg: 'rgba(217, 119, 6, 0.85)'
  },
  crowded: {
    level: 'high',
    label: 'High Crowd',
    percentage: 82,
    color: '#EA580C',
    bg: 'rgba(234, 88, 12, 0.85)'
  },
  very_crowded: {
    level: 'very_high',
    label: 'Very Crowded',
    percentage: 95,
    color: '#DC2626',
    bg: 'rgba(220, 38, 38, 0.85)'
  }
};

const EMPTY_REPORTS = { not_crowded: 0, moderate: 0, crowded: 0, very_crowded: 0 };

export function getCrowdReports(siteId) {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const store = raw ? JSON.parse(raw) : {};
    return store[siteId] || { ...EMPTY_REPORTS };
  } catch (e) {
    return { ...EMPTY_REPORTS };
  }
}

export function submitCrowdReport(siteId, optionId) {
  const current = getCrowdReports(siteId);
  const updated = {
    ...current,
    [optionId]: (current[optionId] || 0) + 1
  };

  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const store = raw ? JSON.parse(raw) : {};
    store[siteId] = updated;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (e) {
    console.error('Failed to save crowd report', e);
  }

  return updated;
}

export function getDominantCrowdStatus(siteId, initialStatus = {}) {
  const reports = getCrowdReports(siteId);
  const totalVotes = Object.values(reports).reduce((a, b) => a + b, 0);
  const maxCap = initialStatus?.maxCapacity || 5000;

  // If no user reports submitted yet for this monument (0 reports)
  if (totalVotes === 0) {
    return {
      ...(initialStatus || {}),
      hasUserReports: false,
      totalReports: 0,
      level: 'none',
      label: 'No recent reports',
      percentage: 0,
      currentVisitors: 0,
      maxCapacity: maxCap,
      lastUpdated: 'No recent reports'
    };
  }
  
  let maxOption = 'not_crowded';
  let maxCount = -1;

  Object.entries(reports).forEach(([opt, count]) => {
    if (count > maxCount) {
      maxCount = count;
      maxOption = opt;
    }
  });

  const info = LEVEL_MAP[maxOption] || LEVEL_MAP.not_crowded;
  const currentVis = Math.round((info.percentage / 100) * maxCap);

  return {
    ...(initialStatus || {}),
    hasUserReports: true,
    level: info.level,
    label: info.label,
    percentage: info.percentage,
    currentVisitors: currentVis,
    maxCapacity: maxCap,
    dominantOption: maxOption,
    dominantVotes: maxCount,
    totalReports: totalVotes,
    reportCounts: reports,
    lastUpdated: `Based on ${totalVotes} recent ${totalVotes === 1 ? 'report' : 'reports'}`
  };
}

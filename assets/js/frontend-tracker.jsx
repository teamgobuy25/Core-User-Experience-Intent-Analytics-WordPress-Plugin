import React, { useEffect, useRef } from 'react';

// Emotion Map Engine based on structural telemetry tracking metrics
const mapActionToEmotion = (actionType, details = {}) => {
  const emotionMap = {
    'SEARCH_CLICK': { intent: 'Orientation', emotion: 'Focused Purpose' },
    'FILTER_APPLY': { intent: 'Analytical Selection', emotion: 'Controlled' },
    'RAGE_CLICK': { intent: 'UI Friction Obstacle', emotion: 'Highly Frustrated' },
    'EXIT_INTENT': { intent: 'Session Termination', emotion: 'Disinterest / Abandonment' },
    'ADD_TO_CART_HOVER': { intent: 'Purchase Consideration', emotion: 'Pleasant Hesitation' }
  };
  return emotionMap[actionType] || { intent: 'General Browsing', emotion: 'Neutral' };
};

export const TelemetryTracker = () => {
  const eventBuffer = useRef([]);
  const config = window.WpTelemetryConfig || { endpoint: '', siteId: 0, userId: 0 };

  const pushToBuffer = (actionType, metadata = {}) => {
    const { intent, emotion } = mapActionToEmotion(actionType, metadata);

     // ADD THIS LINE FOR LOCAL DEVELOPMENT VISIBILITY:
     console.log(`[Telemetry Detected] Action: ${actionType} | Intent: ${intent} | Emotion: ${emotion}`, metadata);


    eventBuffer.current.push({
      actionType,
      metadata,
      intent,
      emotion,
      timestamp: new Date().toISOString(),
      currentUrl: window.location.href
    });
  };

  useEffect(() => {
    // 1. Monitor Page Layout Elements (e.g., Rage Clicks)
    let clickCount = 0;
    let lastClickTime = Date.now();

    const handleDocumentClick = (e) => {
      const now = Date.now();
      if (now - lastClickTime < 350) {
        clickCount++;
        if (clickCount >= 3) {
          pushToBuffer('RAGE_CLICK', { elementTagName: e.target.tagName, elementId: e.target.id });
          clickCount = 0;
        }
      } else {
        clickCount = 1;
      }
      lastClickTime = now;
    };

    // 2. Track Screen Boundary Exit Intent
    const handleMouseLeave = (e) => {
      if (e.clientY < 20) {
        pushToBuffer('EXIT_INTENT', { mouseX: e.clientX, mouseY: e.clientY });
      }
    };

    // Attach native DOM event listeners
    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('mouseleave', handleMouseLeave);

    // 3. Flush Buffer via sendBeacon API when page unloads
    const flushTelemetryData = () => {
      if (eventBuffer.current.length === 0) return;

      const payload = JSON.stringify({
        siteId: config.siteId,
        userId: config.userId,
        sessionToken: sessionStorage.getItem('telemetry_session_id') || 'guest_session',
        events: eventBuffer.current
      });

      // Use modern sendBeacon to ensure logs deliver successfully during tab closure
      navigator.sendBeacon(config.endpoint, payload);
    };

    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flushTelemetryData();
    });

    return () => {
      document.removeEventListener('click', handleDocumentClick);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return null; // Silent background data provider UI layer
};

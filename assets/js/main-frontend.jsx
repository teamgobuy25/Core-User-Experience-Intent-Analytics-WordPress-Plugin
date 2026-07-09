const { createElement, useEffect, useState } = wp.element;
const { render } = wp.element;

// Emotion Map Engine
const mapActionToEmotion = (actionType, details = {}) => {
  const emotionMap = {
    'SEARCH_CLICK': { intent: 'Orientation', emotion: 'Focused Purpose' },
    'FILTER_APPLY': { intent: 'Analytical Selection', emotion: 'Controlled' },
    'RAGE_CLICK': { intent: 'UI Friction Obstacle', emotion: 'Highly Frustrated' },
    'EXIT_INTENT': { intent: 'Session Termination', emotion: 'Disinterest / Abandonment' },
    'ADD_TO_CART_HOVER': { intent: 'Purchase Consideration', emotion: 'Pleasant Hesitation' },
  };
  return emotionMap[actionType] || { intent: 'General Browsing', emotion: 'Neutral' };
};

// Telemetry Tracker (background data provider)
const TelemetryTracker = () => {
  const eventBuffer = [];
  const config = window.WpTelemetryConfig || { endpoint: '', siteId: 0, userId: 0 };

  useEffect(() => {
    console.log('TelemetryTracker mounted, endpoint:', config.endpoint);

    if (!config.endpoint) {
      console.warn('TelemetryTracker: endpoint is missing in WpTelemetryConfig');
      return;
    }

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

    const handleMouseLeave = (e) => {
      if (e.clientY < 20) {
        pushToBuffer('EXIT_INTENT', { mouseX: e.clientX, mouseY: e.clientY });
      }
    };

    const pushToBuffer = (actionType, metadata = {}) => {
      const { intent, emotion } = mapActionToEmotion(actionType, metadata);

      console.log(`[Telemetry Detected] Action: ${actionType} | Intent: ${intent} | Emotion: ${emotion}`, metadata);

      eventBuffer.push({
        actionType,
        metadata,
        intent,
        emotion,
        timestamp: new Date().toISOString(),
        currentUrl: window.location.href,
      });
    };

    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      document.removeEventListener('click', handleDocumentClick);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return createElement('div', { style: { display: 'none' } }, 'Telemetry active');
};

const CONSENT_KEY = 'wp_telemetry_consent_state';

const MainFrontendApp = () => {
  const [consent, setConsent] = useState(null); // 'granted', 'denied', or null

  useEffect(() => {
    const savedConsent = window.localStorage && window.localStorage.getItem(CONSENT_KEY);
    if (savedConsent === 'granted' || savedConsent === 'denied') {
      setConsent(savedConsent);
    }
  }, []);

  const handleAccept = () => {
    if (window.localStorage) {
      window.localStorage.setItem(CONSENT_KEY, 'granted');
    }
    setConsent('granted');
  };

  const handleDecline = () => {
    if (window.localStorage) {
      window.localStorage.setItem(CONSENT_KEY, 'denied');
    }
    setConsent('denied');
  };

  const styles = {
    bannerOverlay: {
      position: 'fixed',
      bottom: '24px',
      left: '24px',
      right: '24px',
      zIndex: 999999,
      display: 'flex',
      justifyContent: 'center',
    },
    bannerContainer: {
      backgroundColor: '#ffffff',
      color: '#1e293b',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      padding: '20px 24px',
      borderRadius: '12px',
      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e2e8f0',
      maxWidth: '800px',
      width: '100%',
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '24px',
      flexWrap: 'wrap',
    },
    textContainer: {
      flex: '1 1 450px',
    },
    title: {
      margin: '0 0 6px 0',
      fontSize: '16px',
      fontWeight: '600',
      color: '#0f172a',
    },
    description: {
      margin: 0,
      fontSize: '13px',
      lineHeight: '1.5',
      color: '#475569',
    },
    link: {
      color: '#2563eb',
      textDecoration: 'underline',
      fontWeight: '500',
    },
    buttonGroup: {
      display: 'flex',
      gap: '12px',
      alignItems: 'center',
      flexShrink: 0,
    },
    declineButton: {
      backgroundColor: '#f1f5f9',
      color: '#475569',
      border: 'none',
      padding: '10px 18px',
      borderRadius: '6px',
      fontSize: '13px',
      fontWeight: '600',
      cursor: 'pointer',
    },
    acceptButton: {
      backgroundColor: '#2563eb',
      color: '#ffffff',
      border: 'none',
      padding: '10px 18px',
      borderRadius: '6px',
      fontSize: '13px',
      fontWeight: '600',
      cursor: 'pointer',
    },
  };

  return createElement(
    'div',
    {},
    // 1. Conditional Tracking Engine
    consent === 'granted' && createElement(TelemetryTracker, {}),

    // 2. Cookie Banner
    consent === null &&
      createElement(
        'div',
        { style: styles.bannerOverlay, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'banner-title' },
        createElement(
          'div',
          { style: styles.bannerContainer },
          createElement(
            'div',
            { style: styles.textContainer },
            createElement('h4', { id: 'banner-title', style: styles.title }, 'We Value Your Experience'),
            createElement(
              'p',
              { style: styles.description },
              'This website uses behavioral analytics to measure layout engagement, scroll patterns, and interface friction. ' +
              'No sensitive input text or password profiles are recorded. You can read our full policies in our ' +
              createElement(
                'a',
                { href: '/privacy-policy', style: styles.link, target: '_blank', rel: 'noopener noreferrer' },
                ' Privacy Policy'
              )
            )
          ),
          createElement(
            'div',
            { style: styles.buttonGroup },
            createElement(
              'button',
              { onClick: handleDecline, style: styles.declineButton, 'aria-label': 'Decline analytics tracking' },
              'Decline'
            ),
            createElement(
              'button',
              { onClick: handleAccept, style: styles.acceptButton, 'aria-label': 'Accept analytics tracking' },
              'Accept Tracking'
            )
          )
        )
      )
  );
};

// Mount the app
const domElement = document.getElementById('wp-telemetry-frontend-root');
if (domElement) {
  render(createElement(MainFrontendApp, {}), domElement);
}

export default MainFrontendApp;
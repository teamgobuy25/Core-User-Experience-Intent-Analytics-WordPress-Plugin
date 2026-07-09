const { createElement, useEffect, useState } = wp.element;
const { render } = wp.element;

// Emotion Map (simple, can be extended)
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

// Styles
const styles = {
  page: {
    padding: '20px',
    background: '#f9fafb',
    minHeight: '100%',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '24px',
  },
  title: {
    margin: '0 0 8px 0',
    fontSize: '24px',
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    margin: 0,
    fontSize: '14px',
    color: '#6b7280',
  },
  cardsRow: {
    display: 'flex',
    gap: '16px',
    marginBottom: '24px',
    flexWrap: 'wrap',
  },
  card: {
    background: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
    padding: '16px 18px',
    minWidth: '180px',
    flex: '1 1 200px',
    boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)',
  },
  cardLabel: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: '6px',
  },
  cardValue: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#111827',
  },
  cardsRowSmall: {
    display: 'flex',
    gap: '16px',
    marginBottom: '24px',
    flexWrap: 'wrap',
  },
  section: {
    background: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
    padding: '18px',
    marginBottom: '24px',
    boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)',
  },
  sectionTitle: {
    margin: '0 0 16px 0',
    fontSize: '16px',
    fontWeight: '700',
    color: '#111827',
  },
  barContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  barRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  barLabel: {
    fontSize: '13px',
    color: '#374151',
    minWidth: '120px',
  },
  barWrapper: {
    background: '#e5e7eb',
    borderRadius: '6px',
    height: '24px',
    width: '100%',
    position: 'relative',
  },
  barFill: {
    height: '100%',
    borderRadius: '6px',
    background: '#3b82f6',
  },
  barValue: {
    fontSize: '12px',
    color: '#6b7280',
    minWidth: '50px',
    textAlign: 'right',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '13px',
  },
  th: {
    textAlign: 'left',
    padding: '10px 12px',
    borderBottom: '1px solid #e5e7eb',
    color: '#6b7280',
    fontWeight: '600',
    fontSize: '12px',
  },
  td: {
    padding: '10px 12px',
    borderBottom: '1px solid #f3f4f6',
    color: '#374151',
  },
  emotionBadge: {
    display: 'inline-block',
    padding: '4px 8px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
    background: '#eff6ff',
    color: '#3b82f6',
  },
  notice: {
    padding: '12px 16px',
    borderRadius: '8px',
    marginBottom: '16px',
  },
  noticeInfo: {
    background: '#eff6ff',
    border: '1px solid #dbeafe',
    color: '#1e40af',
  },
  noticeError: {
    background: '#fef2f2',
    border: '1px solid #fecaca',
    color: '#b91c1c',
  },
};

// Helper to get emotion color
const emotionColor = (emotion) => {
  if (emotion === 'Highly Frustrated') return '#ef4444';
  if (emotion === 'Disinterest / Abandonment') return '#f59e0b';
  if (emotion === 'Focused Purpose') return '#3b82f6';
  if (emotion === 'Controlled') return '#10b981';
  if (emotion === 'Pleasant Hesitation') return '#8b5cf6';
  return '#6b7280';
};

// Admin Dashboard Component
const AdminTelemetryDashboard = () => {
  const [metrics, setMetrics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const adminConfig = window.WpTelemetryAdminConfig || { endpoint: '', token: '' };

  useEffect(() => {
    const loadMetrics = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(adminConfig.endpoint, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${adminConfig.token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!res.ok) {
          throw new Error('Failed to authenticate with telemetry endpoint.');
        }

        const data = await res.json();
        setMetrics(data.metrics || []);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    loadMetrics();
  }, []);

  // Compute some summary stats
  const totalEvents = metrics.reduce((sum, m) => sum + (m.frequency || 0), 0);
  const topEmotion = metrics.length > 0 ? metrics[0].emotion || 'N/A' : 'N/A';
  const topEmotionFreq = metrics.length > 0 ? metrics[0].frequency || 0 : 0;

  if (loading) {
    return createElement(
      'div',
      { style: styles.page },
      createElement(
        'div',
        { style: { ...styles.notice, ...styles.noticeInfo } },
        createElement('p', { style: { margin: 0 } },
          'Loading UX analytics data...'
        )
      )
    );
  }

  if (error) {
    return createElement(
      'div',
      { style: styles.page },
      createElement(
        'div',
        { style: { ...styles.notice, ...styles.noticeError } },
        createElement('p', { style: { margin: 0 } },
          `Data Pipeline Interface Exception: ${error}`
        )
      )
    );
  }

  // Emotion distribution bars
  const emotionBars = metrics.map((m) => {
    const widthPercent = m.percentage || 0;
    const color = emotionColor(m.emotion);
    return createElement(
      'div',
      { key: m.emotion, style: styles.barRow },
      createElement('div', { style: styles.barLabel }, m.emotion),
      createElement(
        'div',
        { style: styles.barWrapper },
        createElement('div', {
          style: {
            ...styles.barFill,
            width: `${widthPercent}%`,
            background: color,
          },
        })
      ),
      createElement('div', { style: styles.barValue },
        `${m.frequency} (${m.percentage || 0}%)`
      )
    );
  });

  return createElement(
    'div',
    { style: styles.page },
    // Header
    createElement(
      'div',
      { style: styles.header },
      createElement(
        'div',
        {},
        createElement('h1', { style: styles.title }, 'UX Analytics Dashboard'),
        createElement('p', { style: styles.subtitle },
          'Behavioral micro-interactions mapped to user emotion and intent'
        )
      )
    ),

    // Key metrics cards
    createElement(
      'div',
      { style: styles.cardsRow },
      createElement(
        'div',
        { style: styles.card },
        createElement('div', { style: styles.cardLabel }, 'Total Events'),
        createElement('div', { style: styles.cardValue }, totalEvents)
      ),
      createElement(
        'div',
        { style: styles.card },
        createElement('div', { style: styles.cardLabel }, 'Top Emotion'),
        createElement('div', { style: styles.cardValue }, topEmotion)
      ),
      createElement(
        'div',
        { style: styles.card },
        createElement('div', { style: styles.cardLabel }, 'Top Emotion Count'),
        createElement('div', { style: styles.cardValue }, topEmotionFreq)
      ),
      createElement(
        'div',
        { style: styles.card },
        createElement('div', { style: styles.cardLabel }, 'Emotion Categories'),
        createElement('div', { style: styles.cardValue }, metrics.length)
      )
    ),

    // Emotion distribution section
    createElement(
      'div',
      { style: styles.section },
      createElement('h2', { style: styles.sectionTitle }, 'Emotion Distribution'),
      createElement('div', { style: styles.barContainer }, emotionBars)
    ),

    // Detailed events table
    createElement(
      'div',
      { style: styles.section },
      createElement('h2', { style: styles.sectionTitle }, 'Emotion Breakdown'),
      createElement(
        'table',
        { style: styles.table },
        createElement(
          'thead',
          {},
          createElement(
            'tr',
            {},
            createElement('th', { style: styles.th }, 'Emotion'),
            createElement('th', { style: styles.th }, 'Frequency'),
            createElement('th', { style: styles.th }, 'Distribution'),
            createElement('th', { style: styles.th }, 'Intent')
          )
        ),
        createElement(
          'tbody',
          {},
          metrics.map((m) =>
            createElement(
              'tr',
              { key: m.emotion },
              createElement(
                'td',
                { style: styles.td },
                createElement(
                  'span',
                  {
                    style: {
                      ...styles.emotionBadge,
                      color: emotionColor(m.emotion),
                      border: `1px solid ${emotionColor(m.emotion)}`,
                    },
                  },
                  m.emotion
                )
              ),
              createElement('td', { style: styles.td }, m.frequency),
              createElement('td', { style: styles.td }, `${m.percentage || 0}%`),
              createElement('td', { style: styles.td }, m.intent || '—')
            )
          )
        )
      )
    )
  );
};

// Mount the admin dashboard
const rootNode = document.getElementById('wp-telemetry-admin-dashboard-root');
if (rootNode) {
  render(createElement(AdminTelemetryDashboard, {}), rootNode);
}

export default AdminTelemetryDashboard;
export { mapActionToEmotion };
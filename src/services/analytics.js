
import mixpanel from 'mixpanel-browser';

// Safe Analytics Service
// Silently fails if blocked by adblockers or if keys are missing
// Wraps all calls in try/catch to prevent app crashes

const ENABLE_ANALYTICS = import.meta.env.VITE_ENABLE_ANALYTICS === 'true';
const MIXPANEL_TOKEN = import.meta.env.VITE_MIXPANEL_TOKEN;

const init = () => {
  if (!ENABLE_ANALYTICS) return;
  
  try {
    if (MIXPANEL_TOKEN) {
      mixpanel.init(MIXPANEL_TOKEN, {
        debug: import.meta.env.DEV,
        track_pageview: true,
        persistence: 'localStorage'
      });
    } else {
      console.warn('⚠️ Mixpanel Token not found, analytics disabled.');
    }
  } catch (error) {
    // Silent fail for adblockers
    if (import.meta.env.DEV) console.warn('Analytics Init Failed (likely AdBlock):', error);
  }
};

const track = (eventName, properties = {}) => {
  if (!ENABLE_ANALYTICS) return;
  
  try {
    if (mixpanel && mixpanel.track) {
      mixpanel.track(eventName, properties);
    }
  } catch (error) {
    // Silent fail
  }
};

const identify = (userId, traits = {}) => {
  if (!ENABLE_ANALYTICS) return;

  try {
    if (mixpanel && mixpanel.identify) {
      mixpanel.identify(userId);
      if (Object.keys(traits).length > 0) {
        mixpanel.people.set(traits);
      }
    }
  } catch (error) {
    // Silent fail
  }
};

const reset = () => {
  if (!ENABLE_ANALYTICS) return;
  try {
    if (mixpanel && mixpanel.reset) {
      mixpanel.reset();
    }
  } catch (error) {
    // Silent fail
  }
};

// Initialize on import
init();

export const analytics = {
  track,
  identify,
  reset
};

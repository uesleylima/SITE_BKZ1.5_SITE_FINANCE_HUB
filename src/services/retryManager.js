/**
 * Generic Retry Manager with Exponential Backoff
 */
export const retryManager = {
  /**
   * Execute a function with retry logic
   * @param {Function} fn - Function to execute (must return a Promise)
   * @param {Object} options - Retry options
   * @returns {Promise<any>}
   */
  async retry(fn, options = {}) {
    const {
      maxRetries = 3,
      baseDelay = 1000,
      backoffFactor = 2,
      jitter = true,
      onRetry = (attempt, error) => console.warn(`Retry attempt ${attempt} failed:`, error)
    } = options;

    let attempt = 0;

    while (attempt < maxRetries) {
      try {
        return await fn();
      } catch (error) {
        attempt++;
        
        if (attempt >= maxRetries) {
          throw error;
        }

        if (onRetry) {
          onRetry(attempt, error);
        }

        // Calculate delay with exponential backoff
        let delay = baseDelay * Math.pow(backoffFactor, attempt - 1);
        
        // Add jitter to prevent thundering herd problem
        if (jitter) {
          delay = delay * (0.5 + Math.random());
        }

        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
};
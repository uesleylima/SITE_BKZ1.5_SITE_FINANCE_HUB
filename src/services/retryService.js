/**
 * Utility to retry async operations (Promises)
 * Useful for network requests that might fail temporarily
 */
export const withRetry = async (operation, retries = 3, delay = 1000) => {
  try {
    return await operation();
  } catch (error) {
    // Don't retry if we ran out of attempts
    if (retries <= 0) throw error;
    
    // Determine if error is retryable
    // Retry on: Network errors, 5xx Server Errors, Timeout
    const isRetryable = 
      error.message === 'Failed to fetch' || 
      error.name === 'TypeError' ||
      (error.status && error.status >= 500) ||
      error.code === 'PGRST500'; // PostgREST internal server error

    if (!isRetryable) throw error;

    console.warn(`Operation failed, retrying in ${delay}ms... (${retries} attempts left)`);
    
    // Wait for delay
    await new Promise(resolve => setTimeout(resolve, delay));
    
    // Retry with exponential backoff
    return withRetry(operation, retries - 1, delay * 2);
  }
};
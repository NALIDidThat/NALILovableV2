/**
 * Error Recovery Utilities for NALI Platform
 * Provides centralized error handling and recovery mechanisms
 */

export interface ErrorState {
  hasError: boolean;
  error?: Error;
  errorCode?: string;
  retryCount: number;
  timestamp: number;
}

export interface RecoveryOptions {
  maxRetries?: number;
  retryDelay?: number;
  fallbackAction?: () => void;
  logError?: boolean;
}

class ErrorRecoveryManager {
  private errorStates = new Map<string, ErrorState>();
  private readonly MAX_RETRIES = 3;
  private readonly RETRY_DELAY = 1000;

  /**
   * Handle API errors with automatic retry logic
   */
  async handleApiError(
    key: string,
    errorFn: () => Promise<any>,
    options: RecoveryOptions = {}
  ): Promise<any> {
    const {
      maxRetries = this.MAX_RETRIES,
      retryDelay = this.RETRY_DELAY,
      fallbackAction,
      logError = true
    } = options;

    const errorState = this.getErrorState(key);

    try {
      const result = await errorFn();
      // Clear error state on success
      this.clearError(key);
      return result;
    } catch (error) {
      if (logError) {
        console.error(`API Error [${key}]:`, error);
      }

      // Update error state
      this.setErrorState(key, {
        hasError: true,
        error: error as Error,
        errorCode: this.getErrorCode(error),
        retryCount: errorState.retryCount + 1,
        timestamp: Date.now()
      });

      // Check if we should retry
      if (errorState.retryCount < maxRetries) {
        console.log(`Retrying [${key}] in ${retryDelay}ms (attempt ${errorState.retryCount + 1}/${maxRetries})`);
        
        await this.delay(retryDelay);
        return this.handleApiError(key, errorFn, options);
      }

      // Execute fallback if available
      if (fallbackAction) {
        console.log(`Executing fallback for [${key}]`);
        fallbackAction();
      }

      throw error;
    }
  }

  /**
   * Get user-friendly error message
   */
  getUserErrorMessage(error: any): string {
    if (!error) return "An unexpected error occurred";

    const errorMessage = error.message || error.toString();

    // Network errors
    if (errorMessage.includes('fetch') || errorMessage.includes('network')) {
      return "Connection lost. Please check your internet connection and try again.";
    }

    // Timeout errors
    if (errorMessage.includes('timeout')) {
      return "Request timed out. The servers might be busy. Please try again.";
    }

    // Rate limiting
    if (errorMessage.includes('429') || errorMessage.includes('too many requests')) {
      return "Too many requests. Please wait a moment before trying again.";
    }

    // Server errors
    if (errorMessage.includes('500') || errorMessage.includes('internal server')) {
      return "Server error. Our team has been notified. Please try again later.";
    }

    // Authentication errors
    if (errorMessage.includes('401') || errorMessage.includes('unauthorized')) {
      return "Session expired. Please refresh the page and try again.";
    }

    // Partnership specific errors
    if (errorMessage.includes('Maximum partnerships')) {
      return "Partnership limit reached. You can have up to 3 accountability partners.";
    }

    if (errorMessage.includes('Partner username is required')) {
      return "Please enter a valid Telegram username.";
    }

    // Default message
    return errorMessage.length > 100 ? "An error occurred. Please try again." : errorMessage;
  }

  /**
   * Check if error is recoverable
   */
  isRecoverableError(error: any): boolean {
    if (!error) return false;

    const errorMessage = error.message || error.toString();
    
    // Network errors are recoverable
    if (errorMessage.includes('fetch') || errorMessage.includes('network')) {
      return true;
    }

    // Timeout errors are recoverable
    if (errorMessage.includes('timeout')) {
      return true;
    }

    // Rate limiting is recoverable with delay
    if (errorMessage.includes('429')) {
      return true;
    }

    // Server errors might be temporary
    if (errorMessage.includes('500')) {
      return true;
    }

    return false;
  }

  /**
   * Get error state for a specific key
   */
  private getErrorState(key: string): ErrorState {
    return this.errorStates.get(key) || {
      hasError: false,
      retryCount: 0,
      timestamp: 0
    };
  }

  /**
   * Set error state
   */
  private setErrorState(key: string, state: ErrorState): void {
    this.errorStates.set(key, state);
  }

  /**
   * Clear error state
   */
  private clearError(key: string): void {
    this.errorStates.delete(key);
  }

  /**
   * Extract error code from error object
   */
  private getErrorCode(error: any): string {
    if (error.code) return error.code.toString();
    if (error.status) return error.status.toString();
    if (error.message?.includes('429')) return '429';
    if (error.message?.includes('500')) return '500';
    if (error.message?.includes('401')) return '401';
    return 'UNKNOWN';
  }

  /**
   * Delay utility for retries
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Reset all error states (useful for cleanup)
   */
  reset(): void {
    this.errorStates.clear();
  }
}

// Export singleton instance
export const errorRecovery = new ErrorRecoveryManager();

/**
 * React hook for error recovery
 */
export function useErrorRecovery() {
  return {
    handleApiError: errorRecovery.handleApiError.bind(errorRecovery),
    getUserErrorMessage: errorRecovery.getUserErrorMessage.bind(errorRecovery),
    isRecoverableError: errorRecovery.isRecoverableError.bind(errorRecovery),
    reset: errorRecovery.reset.bind(errorRecovery)
  };
}
class Logger {
  static logLevels = {
    ERROR: 'error',
    WARN: 'warn',
    INFO: 'info',
    DEBUG: 'debug'
  };

  /**
   * Core logging function
   * @param {string} level - Log level (error, warn, info, debug)
   * @param {string} message - Log message
   * @param {Object} data - Additional data to log
   */
  static log(level, message, data = {}) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level: level.toUpperCase(),
      message,
      ...data,
      sessionId: this.getSessionId(),
      userAgent: navigator.userAgent,
      url: window.location.href
    };
    
    const consoleMethod = console[level] || console.log;
    consoleMethod.call(console, `[${timestamp}] ${level.toUpperCase()}: ${message}`, data);
    
    try {
      const logs = this.getLogs();
      logs.push(logEntry);
      
      if (logs.length > 200) {
        logs.splice(0, logs.length - 200);
      }
      
      sessionStorage.setItem('app_logs', JSON.stringify(logs));
    } catch (error) {
      console.error('Failed to store log:', error);
    }
  }

 
  static info(message, data = {}) {
    this.log(this.logLevels.INFO, message, data);
  }

 
  static error(message, data = {}) {
    this.log(this.logLevels.ERROR, message, data);
  }

 
  static warn(message, data = {}) {
    this.log(this.logLevels.WARN, message, data);
  }

  static debug(message, data = {}) {
    this.log(this.logLevels.DEBUG, message, data);
  }
  static getLogs() {
    try {
      return JSON.parse(sessionStorage.getItem('app_logs') || '[]');
    } catch (error) {
      console.error('Failed to retrieve logs:', error);
      return [];
    }
  }


  static clearLogs() {
    try {
      sessionStorage.removeItem('app_logs');
      this.info('Logs cleared');
    } catch (error) {
      console.error('Failed to clear logs:', error);
    }
  }
  static getSessionId() {
    let sessionId = sessionStorage.getItem('session_id');
    if (!sessionId) {
      sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem('session_id', sessionId);
    }
    return sessionId;
  }

  
  static logUserAction(action, details = {}) {
    this.info(`User Action: ${action}`, {
      action,
      ...details,
      timestamp: new Date().toISOString()
    });
  }

  static logOperation(operation, status, details = {}) {
    const level = status === 'success' ? this.logLevels.INFO : this.logLevels.ERROR;
    this.log(level, `Operation: ${operation} - ${status}`, {
      operation,
      status,
      ...details,
      timestamp: new Date().toISOString()
    });
  }

  static logPerformance(metric, value, details = {}) {
    this.info(`Performance: ${metric}`, {
      metric,
      value,
      ...details,
      timestamp: new Date().toISOString()
    });
  }
  static logValidationError(field, error, formData = {}) {
    this.warn(`Validation Error: ${field}`, {
      field,
      error,
      formData: this.sanitizeFormData(formData),
      timestamp: new Date().toISOString()
    });
  }
  static sanitizeFormData(formData) {
    return { ...formData };
  }

 
  static getLogsByLevel(level) {
    return this.getLogs().filter(log => log.level === level.toUpperCase());
  }

  static getRecentLogs(limit = 50) {
    return this.getLogs().slice(-limit);
  }
  static exportLogs() {
    const logs = this.getLogs();
    const dataStr = JSON.stringify(logs, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `url_shortener_logs_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    this.info('Logs exported', { filename: exportFileDefaultName, logCount: logs.length });
  }
}

Logger.info('Logger initialized', { 
  timestamp: new Date().toISOString(),
  userAgent: navigator.userAgent,
  url: window.location.href
});

export default Logger;
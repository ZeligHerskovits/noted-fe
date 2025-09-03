// Simplified logger utility for automatically capturing console.log calls and saving them to debug files
class Logger {
  constructor() {
    this.logs = [];
    this.maxLogs = 10000; // Keep last 10,000 logs in memory
    this.isInitialized = false;
    this.originalConsoleLog = console.log;
    this.originalConsoleError = console.error;
    this.originalConsoleWarn = console.warn;
    this.originalConsoleInfo = console.info;

    this.init();
  }

  init() {
    if (this.isInitialized) return;

    // Override console methods to capture logs
    console.log = (...args) => this.captureLog("LOG", ...args);
    console.error = (...args) => this.captureLog("ERROR", ...args);
    console.warn = (...args) => this.captureLog("WARN", ...args);
    console.info = (...args) => this.captureLog("INFO", ...args);

    this.isInitialized = true;

    // Log the logger initialization
    this.originalConsoleLog(
      "🔧 Logger initialized - capturing all console output to files"
    );
  }

  captureLog(level, ...args) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message: args.map((arg) => this.formatArg(arg)).join(" "),
      rawArgs: args,
      stack: new Error().stack,
    };

    // Add to in-memory logs
    this.logs.push(logEntry);

    // Keep only the last maxLogs entries
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // Call original console method to maintain browser console output
    switch (level) {
      case "LOG":
        this.originalConsoleLog(...args);
        break;
      case "ERROR":
        this.originalConsoleError(...args);
        break;
      case "WARN":
        this.originalConsoleWarn(...args);
        break;
      case "INFO":
        this.originalConsoleInfo(...args);
        break;
      default:
        this.originalConsoleLog(...args);
        break;
    }

    // Automatically save to file
    this.saveToFile(logEntry);
  }

  formatArg(arg) {
    if (arg === null) return "null";
    if (arg === undefined) return "undefined";

    if (typeof arg === "object") {
      try {
        if (arg instanceof Error) {
          return `Error: ${arg.message}\n${arg.stack}`;
        }
        if (arg instanceof Date) {
          return arg.toISOString();
        }
        if (Array.isArray(arg)) {
          return `[${arg.map((item) => this.formatArg(item)).join(", ")}]`;
        }
        return JSON.stringify(arg, null, 2);
      } catch (e) {
        return `[Object: ${arg.constructor.name}]`;
      }
    }

    return String(arg);
  }

  saveToFile(logEntry) {
    try {
      // Create log entry string
      const logString = `[${logEntry.timestamp}] ${logEntry.level}: ${logEntry.message}\n`;

      // Use the File System Access API if available (modern browsers)
      if ("showSaveFilePicker" in window) {
        this.saveToFileModern(logString);
      } else {
        // Fallback: use download approach for older browsers
        this.saveToFileFallback(logString);
      }
    } catch (error) {
      // If file saving fails, just log the error to console
      this.originalConsoleError("Failed to save log to file:", error);
    }
  }

  async saveToFileModern(logString) {
    try {
      // Check if we have a file handle already
      if (!this.fileHandle) {
        // Try to get existing file handle or create new one
        try {
          this.fileHandle = await window.showOpenFilePicker({
            types: [
              {
                description: "Debug Log File",
                accept: { "text/plain": [".log"] },
              },
            ],
            multiple: false,
          });
        } catch (e) {
          // If user cancels, create a new file
          this.fileHandle = await window.showSaveFilePicker({
            suggestedName: "debug.log",
            types: [
              {
                description: "Debug Log File",
                accept: { "text/plain": [".log"] },
              },
            ],
          });
        }
      }

      // Append to the file
      const writable = await this.fileHandle.createWritable({
        keepExistingData: true,
      });
      await writable.write(logString);
      await writable.close();
    } catch (error) {
      this.originalConsoleError("Failed to save log using modern API:", error);
      // Fallback to download method
      this.saveToFileFallback(logString);
    }
  }

  saveToFileFallback(logString) {
    // Create a blob and download it
    const blob = new Blob([logString], { type: "text/plain" });
    const url = URL.createObjectURL(blob);

    // Create a temporary download link
    const a = document.createElement("a");
    a.href = url;
    a.download = "debug.log";
    a.style.display = "none";

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    // Clean up
    URL.revokeObjectURL(url);
  }

  // Method to get all logs (for debugging purposes)
  getLogs() {
    return [...this.logs];
  }

  // Method to get logs by level
  getLogsByLevel(level) {
    return this.logs.filter((log) => log.level === level);
  }

  // Method to search logs
  searchLogs(query) {
    const searchTerm = query.toLowerCase();
    return this.logs.filter(
      (log) =>
        log.message.toLowerCase().includes(searchTerm) ||
        log.level.toLowerCase().includes(searchTerm)
    );
  }

  // Method to clear logs
  clearLogs() {
    this.logs = [];
    this.originalConsoleLog("🧹 Logs cleared");
  }

  // Method to export logs as JSON
  exportLogsAsJSON() {
    const dataStr = JSON.stringify(this.logs, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `debug-logs-${new Date().toISOString().split("T")[0]}.json`;
    a.style.display = "none";

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    URL.revokeObjectURL(url);
  }

  // Method to get log statistics
  getLogStats() {
    const stats = {
      total: this.logs.length,
      byLevel: {},
      byHour: {},
      recentActivity: this.logs.slice(-100), // Last 100 logs
    };

    // Count by level
    this.logs.forEach((log) => {
      stats.byLevel[log.level] = (stats.byLevel[log.level] || 0) + 1;
    });

    // Count by hour
    this.logs.forEach((log) => {
      const hour = new Date(log.timestamp).getHours();
      stats.byHour[hour] = (stats.byHour[hour] || 0) + 1;
    });

    return stats;
  }
}

// Create and export the logger instance
const logger = new Logger();

// Export the logger instance and utility functions
export default logger;

// Export utility functions
export const {
  getLogs,
  getLogsByLevel,
  searchLogs,
  clearLogs,
  exportLogsAsJSON,
  getLogStats,
} = logger;

// Also export the logger class for advanced usage
export { Logger };

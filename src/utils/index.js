// Main logging utilities index file - simplified for automatic file logging only
export { default as logger } from "./logger";

// Re-export utility functions for convenience
export {
  getLogs,
  getLogsByLevel,
  searchLogs,
  clearLogs,
  exportLogsAsJSON,
  getLogStats,
} from "./logger";

// Export the logger class for advanced usage
export { Logger } from "./logger";

// Re-export the default from logger directly
export { default } from "./logger";

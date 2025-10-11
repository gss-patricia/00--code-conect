/**
 * EVENT LOGGER
 *
 * Logger estruturado para rastrear eventos da aplicação (usuário e sistema).
 * Logs aparecem tanto localmente quanto no Vercel.
 *
 * Níveis:
 * - info: Eventos normais (login, views, etc)
 * - warn: Comportamentos anormais mas não críticos
 * - error: Erros que impedem operações
 * - debug: Informações técnicas (apenas dev)
 */

import { log } from "./logger.js";

// ========================================
// DEFINIÇÃO DE STEPS E OPERATIONS
// ========================================

export const EVENT_STEPS = {
  AUTH: "AUTH",
  VIEW: "VIEW",
  INTERACTION: "INTERACTION",
  NAVIGATION: "NAVIGATION",
  SYSTEM: "SYSTEM",
};

export const EVENT_OPERATIONS = {
  // AUTH
  LOGIN_ATTEMPT: "LOGIN_ATTEMPT",
  LOGIN_SUCCESS: "LOGIN_SUCCESS",
  LOGIN_FAILED: "LOGIN_FAILED",
  LOGOUT: "LOGOUT",
  REGISTER_ATTEMPT: "REGISTER_ATTEMPT",
  REGISTER_SUCCESS: "REGISTER_SUCCESS",
  REGISTER_FAILED: "REGISTER_FAILED",

  // VIEW
  VIEW_HOME: "VIEW_HOME",
  VIEW_POST_DETAILS: "VIEW_POST_DETAILS",
  VIEW_LOGIN_PAGE: "VIEW_LOGIN_PAGE",
  VIEW_REGISTER_PAGE: "VIEW_REGISTER_PAGE",

  // INTERACTION
  SUBMIT_COMMENT: "SUBMIT_COMMENT",
  SUBMIT_REPLY: "SUBMIT_REPLY",
  LIKE_POST: "LIKE_POST",
  SEARCH: "SEARCH",

  // NAVIGATION
  NAVIGATE_TO_POST: "NAVIGATE_TO_POST",
  NAVIGATE_TO_HOME: "NAVIGATE_TO_HOME",
};

// ========================================
// EVENT LOGGER CLASS
// ========================================

class EventLogger {
  /**
   * Formata o contexto do evento para o log
   */
  _formatEventContext(userId, additionalData = {}) {
    return {
      timestamp: new Date().toISOString(),
      userId: userId || "anonymous",
      environment: process.env.NODE_ENV || "development",
      ...additionalData,
    };
  }

  /**
   * Log de evento - INFO
   */
  async logEvent(step, operation, userId, metadata = {}) {
    const context = this._formatEventContext(userId, {
      step,
      operation,
      ...metadata,
    });

    await log.info(`[EVENT] ${step} → ${operation}`, context);

    // Também logar no console para Vercel (se não estiver em test)
    if (process.env.NODE_ENV !== "test") {
      console.log(
        JSON.stringify({
          type: "EVENT",
          level: "info",
          step,
          operation,
          ...context,
        })
      );
    }
  }

  /**
   * Log de warning
   */
  async logEventWarning(step, operation, userId, warning, metadata = {}) {
    const context = this._formatEventContext(userId, {
      step,
      operation,
      warning,
      ...metadata,
    });

    await log.warn(
      `[EVENT_WARNING] ${step} → ${operation}: ${warning}`,
      context
    );

    if (process.env.NODE_ENV !== "test") {
      console.warn(
        JSON.stringify({
          type: "EVENT_WARNING",
          level: "warn",
          step,
          operation,
          warning,
          ...context,
        })
      );
    }
  }

  /**
   * Log de erro
   */
  async logEventError(step, operation, userId, error, metadata = {}) {
    const context = this._formatEventContext(userId, {
      step,
      operation,
      error: error?.message || error,
      errorStack: error?.stack,
      ...metadata,
    });

    await log.error(
      `[EVENT_ERROR] ${step} → ${operation}: ${error?.message || error}`,
      context
    );

    if (process.env.NODE_ENV !== "test") {
      console.error(
        JSON.stringify({
          type: "EVENT_ERROR",
          level: "error",
          step,
          operation,
          error: error?.message || error,
          ...context,
        })
      );
    }
  }

  // ========================================
  // HELPERS ESPECÍFICOS PARA CADA OPERAÇÃO
  // ========================================

  // AUTH
  async logLogin(userId, success = true, error = null) {
    if (success) {
      await this.logEvent(
        EVENT_STEPS.AUTH,
        EVENT_OPERATIONS.LOGIN_SUCCESS,
        userId,
        { sessionStarted: true }
      );
    } else {
      await this.logEventError(
        EVENT_STEPS.AUTH,
        EVENT_OPERATIONS.LOGIN_FAILED,
        null,
        error
        // ❌ Sem PII - não logar email ou dados pessoais
      );
    }
  }

  async logLogout(userId) {
    await this.logEvent(EVENT_STEPS.AUTH, EVENT_OPERATIONS.LOGOUT, userId, {
      sessionEnded: true,
    });
  }

  async logRegister(userId, success = true, error = null) {
    if (success) {
      await this.logEvent(
        EVENT_STEPS.AUTH,
        EVENT_OPERATIONS.REGISTER_SUCCESS,
        userId,
        { accountCreated: true }
      );
    } else {
      await this.logEventError(
        EVENT_STEPS.AUTH,
        EVENT_OPERATIONS.REGISTER_FAILED,
        null,
        error
        // ❌ Sem PII - não logar email ou dados pessoais
      );
    }
  }

  // VIEW
  async logViewHome(userId, metadata = {}) {
    await this.logEvent(
      EVENT_STEPS.VIEW,
      EVENT_OPERATIONS.VIEW_HOME,
      userId,
      metadata
    );
  }

  async logViewPostDetails(userId, postId, postSlug, metadata = {}) {
    await this.logEvent(
      EVENT_STEPS.VIEW,
      EVENT_OPERATIONS.VIEW_POST_DETAILS,
      userId,
      {
        postId,
        postSlug,
        ...metadata,
      }
    );
  }

  // INTERACTION
  async logSubmitComment(userId, postId, success = true, error = null) {
    if (success) {
      await this.logEvent(
        EVENT_STEPS.INTERACTION,
        EVENT_OPERATIONS.SUBMIT_COMMENT,
        userId,
        { postId, commentCreated: true }
      );
    } else {
      await this.logEventError(
        EVENT_STEPS.INTERACTION,
        EVENT_OPERATIONS.SUBMIT_COMMENT,
        userId,
        error,
        { postId }
      );
    }
  }

  async logSubmitReply(
    userId,
    commentId,
    postId,
    success = true,
    error = null
  ) {
    if (success) {
      await this.logEvent(
        EVENT_STEPS.INTERACTION,
        EVENT_OPERATIONS.SUBMIT_REPLY,
        userId,
        { commentId, postId, replyCreated: true }
      );
    } else {
      await this.logEventError(
        EVENT_STEPS.INTERACTION,
        EVENT_OPERATIONS.SUBMIT_REPLY,
        userId,
        error,
        { commentId, postId }
      );
    }
  }

  async logLikePost(userId, postId) {
    await this.logEvent(
      EVENT_STEPS.INTERACTION,
      EVENT_OPERATIONS.LIKE_POST,
      userId,
      { postId }
    );
  }

  async logSearch(userId, searchTerm, resultsCount = 0) {
    await this.logEvent(
      EVENT_STEPS.INTERACTION,
      EVENT_OPERATIONS.SEARCH,
      userId,
      { searchTerm, resultsCount }
    );
  }
}

// ========================================
// EXPORT SINGLETON
// ========================================

export const eventLogger = new EventLogger();

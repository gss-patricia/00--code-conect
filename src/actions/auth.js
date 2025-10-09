"use server";

import { auth } from "../../supabase/auth";
import { log } from "../lib/logger";

export async function signUp(email, password, userData = {}) {
  try {
    const { data, error } = await auth.signUp(email, password, userData);

    if (error) {
      await log.error("Erro no signup", {
        email,
        error: error.message,
        action: "signUp",
      });
      return { success: false, error: error.message };
    }

    await log.info("Usuário criado com sucesso", {
      email,
      user_id: data.user?.id,
      action: "signUp",
    });

    return { success: true, data };
  } catch (err) {
    await log.error("Erro inesperado no signup", {
      email,
      error: err.message,
      action: "signUp",
    });
    return { success: false, error: "Erro interno do servidor" };
  }
}

export async function signIn(email, password) {
  try {
    const { data, error } = await auth.signIn(email, password);

    if (error) {
      await log.warn("Tentativa de login falhou", {
        email,
        error: error.message,
        action: "signIn",
      });
      return { success: false, error: error.message };
    }

    await log.info("Login realizado com sucesso", {
      email,
      user_id: data.user?.id,
      action: "signIn",
    });

    return { success: true, data };
  } catch (err) {
    await log.error("Erro inesperado no login", {
      email,
      error: err.message,
      action: "signIn",
    });
    return { success: false, error: "Erro interno do servidor" };
  }
}

export async function signOut() {
  try {
    const { error } = await auth.signOut();

    if (error) {
      await log.error("Erro no logout", {
        error: error.message,
        action: "signOut",
      });
      return { success: false, error: error.message };
    }

    await log.info("Logout realizado com sucesso", {
      action: "signOut",
    });

    return { success: true };
  } catch (err) {
    await log.error("Erro inesperado no logout", {
      error: err.message,
      action: "signOut",
    });
    return { success: false, error: "Erro interno do servidor" };
  }
}

export async function getCurrentUser() {
  try {
    const { user, error } = await auth.getCurrentUser();

    if (error) {
      await log.warn("Erro ao buscar usuário atual", {
        error: error.message,
        action: "getCurrentUser",
      });
      return { success: false, error: error.message };
    }

    return { success: true, user };
  } catch (err) {
    await log.error("Erro inesperado ao buscar usuário", {
      error: err.message,
      action: "getCurrentUser",
    });
    return { success: false, error: "Erro interno do servidor" };
  }
}

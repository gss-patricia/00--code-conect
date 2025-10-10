"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Verificar se há usuário logado
    const checkUser = async () => {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();
        console.log("🔍 Resultado do getSession:", {
          session: session?.user?.email,
          error,
        });

        if (error) {
          console.log("Erro ao verificar sessão:", error.message);
          setUser(null);
        } else if (session?.user) {
          console.log("Usuário logado:", session.user.email);
          setUser(session.user);
        } else {
          console.log("Nenhuma sessão ativa");
          setUser(null);
        }
      } catch (error) {
        console.error("Erro ao verificar usuário:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkUser();

    // Escutar mudanças de autenticação
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      console.log("🔄 Auth state changed:", event, session?.user?.email);

      if (event === "SIGNED_IN" && session?.user) {
        console.log(
          "✅ Usuário logado via onAuthStateChange:",
          session.user.email
        );
        setUser(session.user);
        setLoading(false);
      } else if (event === "SIGNED_OUT") {
        console.log("❌ Usuário deslogado via onAuthStateChange");
        setUser(null);
        setLoading(false);
      } else if (event === "TOKEN_REFRESHED") {
        console.log("🔄 Token renovado:", session?.user?.email);
        if (session?.user) {
          setUser(session.user);
        }
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("Erro ao fazer logout:", error);
      } else {
        setUser(null);
        router.push("/login");
      }
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    }
  };

  return {
    user,
    loading,
    signOut,
    isAuthenticated: !!user,
  };
};

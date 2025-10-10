"use server";

import { revalidatePath } from "next/cache";
import { database } from "../lib/database";
import { createClient } from "../utils/supabase/server";

export async function incrementThumbsUp(post) {
  try {
    // ✅ PROTEÇÃO: Verificar autenticação
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      throw new Error("Não autenticado");
    }

    await database.incrementPostLikes(post.id);
    revalidatePath("/");
    revalidatePath(`/${post.slug}`);
  } catch (err) {
    throw err;
  }
}

export async function postComment(post, formData) {
  try {
    // ✅ PROTEÇÃO: Verificar autenticação e usar usuário real
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      throw new Error("Não autenticado");
    }

    // ✅ USAR USUÁRIO AUTENTICADO ao invés de hardcoded
    // Buscar o usuário no banco usando o email do Supabase
    const author = await database.getUserByUsername(user.email.split("@")[0]);

    await database.createComment(formData.get("text"), author.id, post.id);
    revalidatePath("/");
    revalidatePath(`/${post.slug}`);
  } catch (err) {
    throw err;
  }
}

export async function postReply(parent, formData) {
  try {
    // ✅ PROTEÇÃO: Verificar autenticação e usar usuário real
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      throw new Error("Não autenticado");
    }

    // ✅ USAR USUÁRIO AUTENTICADO ao invés de hardcoded
    const author = await database.getUserByUsername(user.email.split("@")[0]);

    // Criar o comentário usando o postId do parent
    await database.createComment(
      formData.get("text"),
      author.id,
      parent.postId, // ✅ Usar postId do comment
      parent.parentId ?? parent.id // ✅ Parent ID (se for resposta à resposta)
    );

    // Buscar o post para pegar o slug para revalidate
    const post = await database.getPostById(parent.postId);
    revalidatePath(`/${post.slug}`);
  } catch (err) {
    throw err;
  }
}

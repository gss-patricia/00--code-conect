import db from "../../supabase/db";

// Data layer para centralizar todas as consultas do Supabase
export class DatabaseService {
  // ===== POSTS =====

  async getAllPosts(page = 1, searchTerm = null) {
    try {
      const perPage = 4;
      const skip = (page - 1) * perPage;

      // Construir query base
      let query = db
        .from("Post")
        .select(
          `
          *,
          author:User(*),
          comments:Comment(*)
        `
        )
        .order("id", { ascending: false })
        .range(skip, skip + perPage - 1);

      // Adicionar filtro de busca se necessário
      if (searchTerm) {
        query = query.ilike("title", `%${searchTerm}%`);
      }

      const { data: posts, error, count } = await query;

      if (error) {
        console.error("Erro ao buscar posts", {
          error: error.message,
          page,
          searchTerm,
        });
        throw error;
      }

      // Calcular paginação
      const totalItems = count || 0;
      const totalPages = Math.ceil(totalItems / perPage);
      const prev = page > 1 ? page - 1 : null;
      const next = page < totalPages ? page + 1 : null;

      console.info("Posts buscados com sucesso", {
        count: posts?.length || 0,
        page,
        searchTerm,
      });

      return { data: posts || [], prev, next };
    } catch (error) {
      console.error("Falha ao obter posts", {
        error: error.message,
        page,
        searchTerm,
      });
      return { data: [], prev: null, next: null };
    }
  }

  async getPostBySlug(slug) {
    try {
      const { data: post, error } = await db
        .from("Post")
        .select(
          `
          *,
          author:User(*),
          comments:Comment(
            *,
            author:User(*),
            children:Comment(
              *,
              author:User(*)
            )
          )
        `
        )
        .eq("slug", slug)
        .single();

      if (error) {
        console.error("Erro ao buscar post por slug", {
          slug,
          error: error.message,
        });
        throw error;
      }

      if (!post) {
        throw new Error(`Post com o slug ${slug} não foi encontrado`);
      }

      // Filtrar apenas comentários principais (parentId = null)
      const mainComments =
        post.comments?.filter((comment) => comment.parentId === null) || [];
      post.comments = mainComments;

      console.info("Post encontrado por slug", {
        slug,
        post_id: post.id,
        comments_count: mainComments.length,
      });

      return post;
    } catch (error) {
      console.error("Falha ao obter post por slug", {
        slug,
        error: error.message,
      });
      throw error;
    }
  }

  async getPostById(postId) {
    try {
      const { data: post, error } = await db
        .from("Post")
        .select("id, slug, title")
        .eq("id", postId)
        .single();

      if (error) {
        console.error("Erro ao buscar post por ID", {
          postId,
          error: error.message,
        });
        throw error;
      }

      if (!post) {
        throw new Error(`Post com ID ${postId} não foi encontrado`);
      }

      console.info("Post encontrado por ID", {
        postId,
        slug: post.slug,
        title: post.title,
      });

      return post;
    } catch (error) {
      console.error("Falha ao obter post por ID", {
        postId,
        error: error.message,
      });
      throw error;
    }
  }

  async incrementPostLikes(postId) {
    try {
      // Primeiro buscar o post atual para pegar o número de likes
      const { data: currentPost, error: fetchError } = await db
        .from("Post")
        .select("likes")
        .eq("id", postId)
        .single();

      if (fetchError) {
        console.error("Erro ao buscar post para incrementar likes", {
          postId,
          error: fetchError.message,
        });
        throw fetchError;
      }

      // Incrementar likes
      const { data, error } = await db
        .from("Post")
        .update({ likes: (currentPost.likes || 0) + 1 })
        .eq("id", postId)
        .select()
        .single();

      if (error) {
        console.error("Erro ao incrementar likes", {
          postId,
          error: error.message,
        });
        throw error;
      }

      console.info("Likes incrementados com sucesso", {
        postId,
        new_likes: data.likes,
      });

      return data;
    } catch (error) {
      console.error("Falha ao incrementar likes", {
        postId,
        error: error.message,
      });
      throw error;
    }
  }

  // ===== COMMENTS =====

  async createComment(text, authorId, postId, parentId = null) {
    try {
      const { data, error } = await db
        .from("Comment")
        .insert({
          text,
          authorId,
          postId,
          parentId,
        })
        .select(
          `
          *,
          author:User(*)
        `
        )
        .single();

      if (error) {
        console.error("Erro ao criar comentário", {
          error: error.message,
          postId,
          authorId,
          parentId,
        });
        throw error;
      }

      console.info("Comentário criado com sucesso", {
        comment_id: data.id,
        postId,
        authorId,
        parentId,
      });

      return data;
    } catch (error) {
      console.error("Falha ao criar comentário", {
        error: error.message,
        postId,
        authorId,
        parentId,
      });
      throw error;
    }
  }

  async getCommentReplies(parentId) {
    try {
      const { data: replies, error } = await db
        .from("Comment")
        .select(
          `
          *,
          author:User(*)
        `
        )
        .eq("parentId", parentId)
        .order("createdAt", { ascending: true });

      if (error) {
        console.error("Erro ao buscar respostas do comentário", {
          parentId,
          error: error.message,
        });
        throw error;
      }

      console.info("Respostas do comentário buscadas", {
        parentId,
        replies_count: replies?.length || 0,
      });

      return replies || [];
    } catch (error) {
      console.error("Falha ao buscar respostas do comentário", {
        parentId,
        error: error.message,
      });
      return [];
    }
  }

  // ===== USERS =====

  async getUserByUsername(username) {
    try {
      const { data: user, error } = await db
        .from("User")
        .select("*")
        .eq("username", username)
        .single();

      if (error) {
        console.error("Erro ao buscar usuário por username", {
          username,
          error: error.message,
        });
        throw error;
      }

      return user;
    } catch (error) {
      console.error("Falha ao buscar usuário por username", {
        username,
        error: error.message,
      });
      throw error;
    }
  }

  // ===== UTILS =====

  async getPostCount(searchTerm = null) {
    try {
      let query = db.from("Post").select("*", { count: "exact", head: true });

      if (searchTerm) {
        query = query.ilike("title", `%${searchTerm}%`);
      }

      const { count, error } = await query;

      if (error) {
        console.error("Erro ao contar posts", {
          error: error.message,
          searchTerm,
        });
        throw error;
      }

      return count || 0;
    } catch (error) {
      console.error("Falha ao contar posts", {
        error: error.message,
        searchTerm,
      });
      return 0;
    }
  }
}

// Instância singleton
export const database = new DatabaseService();
export default database;

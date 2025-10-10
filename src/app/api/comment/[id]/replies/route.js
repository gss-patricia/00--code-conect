import { database } from "../../../../../lib/database";
import { createClient } from "@/utils/supabase/server";

export async function GET(_request, { params }) {
  try {
    // ✅ PROTEÇÃO: Validar autenticação antes de processar
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return Response.json({ error: "Não autenticado" }, { status: 401 });
    }

    const resolvedParams = await params;
    const replies = await database.getCommentReplies(
      parseInt(resolvedParams.id)
    );
    return Response.json(replies);
  } catch (error) {
    return Response.json(
      { error: "Erro ao buscar respostas" },
      { status: 500 }
    );
  }
}

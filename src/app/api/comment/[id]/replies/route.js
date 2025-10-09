import { database } from "@/lib/database";

export async function GET(_request, { params }) {
  try {
    const replies = await database.getCommentReplies(parseInt(params.id));
    return Response.json(replies);
  } catch (error) {
    return Response.json(
      { error: "Erro ao buscar respostas" },
      { status: 500 }
    );
  }
}

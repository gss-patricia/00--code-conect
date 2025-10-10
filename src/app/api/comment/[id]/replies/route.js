import { database } from "../../../../../lib/database";

export async function GET(_request, { params }) {
  try {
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

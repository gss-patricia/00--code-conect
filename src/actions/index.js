"use server";

import { revalidatePath } from "next/cache";
import { database } from "@/lib/database";

export async function incrementThumbsUp(post) {
  try {
    await database.incrementPostLikes(post.id);
    revalidatePath("/");
    revalidatePath(`/${post.slug}`);
  } catch (err) {
    throw err;
  }
}

export async function postComment(post, formData) {
  try {
    const author = await database.getUserByUsername("anabeatriz_dev");
    await database.createComment(formData.get("text"), author.id, post.id);
    revalidatePath("/");
    revalidatePath(`/${post.slug}`);
  } catch (err) {
    throw err;
  }
}

export async function postReply(parent, formData) {
  try {
    const author = await database.getUserByUsername("anabeatriz_dev");
    const post = await database.getPostBySlug(parent.slug);
    await database.createComment(
      formData.get("text"),
      author.id,
      post.id,
      parent.parentId ?? parent.id
    );
    revalidatePath(`/${post.slug}`);
  } catch (err) {
    throw err;
  }
}

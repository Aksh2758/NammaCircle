import type { Group, Post, User } from "./seed";

/** Apartment-only posts stay inside that apartment; area posts reach everyone in the locality. */
export function canSeePost(post: Post, me: User, author?: User) {
  // No trusted sessions or resident authorization exist in this offline prototype.
  // Fail closed rather than mistaking editable localStorage for verification.
  if (post.scope === "society") return false;
  return !!author && author.locality.trim().toLowerCase() === me.locality.trim().toLowerCase();
}

/** Apartment groups are only for residents of that apartment; area and interest groups are open to all. */
export function canJoinGroup(group: Group, me: User) {
  if (group.kind === "Society") return false;
  return group.locality.trim().toLowerCase() === me.locality.trim().toLowerCase();
}

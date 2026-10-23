import type { Group, Post, User } from "./seed";

/** Apartment-only posts stay inside that apartment; area posts reach everyone in the locality. */
export function canSeePost(post: Post, me: User, author?: User) {
  if (post.scope === "society") return !!me.society && post.society === me.society;
  return !author || author.locality === me.locality;
}

/** Apartment groups are only for residents of that apartment; area and interest groups are open to all. */
export function canJoinGroup(group: Group, me: User) {
  if (group.kind !== "Society") return true;
  return !!me.society && group.society === me.society;
}

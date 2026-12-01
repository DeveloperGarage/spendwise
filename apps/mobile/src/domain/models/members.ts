export type Member = {
  id: string;
  displayName: string;
  email: string;
}

/** A numeric value (amount, percent or share) keyed by member id. */
export type MemberValues = Record<Member["id"], number>;

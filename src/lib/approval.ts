import { createHmac, timingSafeEqual } from 'crypto';

// Chaque lien de validation a son propre jeton, valable pour un seul utilisateur
export function createApprovalToken(userId: string, secret: string): string {
  return createHmac('sha256', secret).update(userId).digest('hex');
}

export function isApprovalTokenValid(userId: string, token: string, secret: string): boolean {
  const expected = Buffer.from(createApprovalToken(userId, secret));
  const received = Buffer.from(token);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

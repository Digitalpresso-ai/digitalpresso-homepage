/**
 * Postgres unique 제약 위반(23505) 여부.
 * drizzle 이 postgres.js 에러를 cause 로 감싸는 경우까지 확인한다.
 */
export function isUniqueViolation(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; current && depth < 3; depth++) {
    if (typeof current === 'object' && (current as { code?: unknown }).code === '23505') return true;
    current = (current as { cause?: unknown }).cause;
  }
  return false;
}

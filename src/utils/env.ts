// central place to access environment variables with sensible defaults

export const BASE_URL = process.env.BASE_URL || 'http://localhost';
export const EMAIL = process.env.EMAIL || 'user@example.com';
export const PASSWORD = process.env.PASSWORD || 'password123';

// [CHANGED] extracted repeated skip guard from individual tests into a shared helper.
// Call test.skip(isPlaceholderCredentials(), '...') in a beforeEach instead of
// copy-pasting the same if-block into every test that needs real credentials.
export function isPlaceholderCredentials(): boolean {
  return EMAIL === 'user@example.com' || PASSWORD === 'password123';
}

// additional variables can be added here as needed

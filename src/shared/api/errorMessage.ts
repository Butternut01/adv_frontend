/** Turns any RTK Query error into a message that can be shown to the user. */
export function errorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null) {
    if ('data' in error) {
      const data = (error as { data: unknown }).data;
      if (typeof data === 'object' && data !== null && 'message' in data) {
        return String((data as { message: unknown }).message);
      }
    }
    if ('status' in error && (error as { status: unknown }).status === 'FETCH_ERROR') {
      return 'The server cannot be reached. Check your connection.';
    }
  }
  return 'Something went wrong. Please try again.';
}

// One place for all API calls
export async function api(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Request timed out');
    throw err;
  } finally {
    clearTimeout(timer);
  }
  let data = {};
  let badJson = false;
  try {
    data = await res.json();
  } catch {
    badJson = true;
  }

  if (!res.ok) {
    const error = new Error(
      data.message || (badJson ? 'Server returned an invalid response' : 'Cannot reach the server')
    );
    error.status = res.status;
    throw error;
  }
  if (badJson) {
    throw new Error('Server returned an invalid response');
  }
  return data;
}

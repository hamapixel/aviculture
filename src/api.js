export async function request(path, data) {
  const options = {};
  if (data) {
    const cookie = document.cookie.split('; ').find(item => item.startsWith('csrftoken='));
    options.method = 'POST';
    options.headers = { 'Content-Type': 'application/json', 'X-CSRFToken': cookie?.slice(10) || '' };
    options.body = JSON.stringify(data);
  }
  const response = await fetch('/api/flocks/' + path, options);
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'Connexion au serveur impossible. Réessaie.');
  return result;
}

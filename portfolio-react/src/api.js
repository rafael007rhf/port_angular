export const API = 'http://localhost:3000';

export async function pedirApi(caminho, { method = 'GET', token, dados, signal } = {}) {
  const headers = {};
  if (dados) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let resposta;
  try {
    resposta = await fetch(`${API}/api${caminho}`, {
      method, headers, signal, body: dados ? JSON.stringify(dados) : undefined,
    });
  } catch (erro) {
    if (signal?.aborted) throw erro;
    throw new Error('Não consegui falar com a API. Confira se ela está ligada.');
  }

  if (resposta.status === 204) return;
  const corpo = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    const erro = new Error(corpo?.erro ?? 'A API não conseguiu concluir o pedido.');
    erro.status = resposta.status;
    throw erro;
  }
  return corpo;
}

export const API = (import.meta.env.VITE_API_URL?.trim()
  || (import.meta.env.DEV ? 'http://localhost:3000' : '')).replace(/\/+$/, '');

export async function carregarReserva(arquivo, signal) {
  const resposta = await fetch(`${import.meta.env.BASE_URL}${arquivo}`, { signal });
  if (!resposta.ok) throw new Error('Cópia de reserva indisponível.');
  return resposta.json();
}

export async function pedirApi(caminho, { method = 'GET', token, dados, signal } = {}) {
  const indisponivel = 'A API do portfólio está fora do ar. Ligue o servidor para usar a gestão.';
  if (!API) throw new Error(indisponivel);

  const headers = {};
  if (dados) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let resposta;
  try {
    resposta = await fetch(`${API}/api${caminho}`, {
      method, headers, signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(8000)]) : AbortSignal.timeout(8000),
      body: dados ? JSON.stringify(dados) : undefined,
    });
  } catch (erro) {
    if (signal?.aborted) throw erro;
    throw new Error(indisponivel);
  }

  if (resposta.status === 204) return;
  const corpo = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    const erro = new Error(corpo?.erro ?? 'A API não conseguiu concluir o pedido.');
    erro.status = resposta.status;
    throw erro;
  }
  if (corpo === null) throw new Error(indisponivel);
  return corpo;
}

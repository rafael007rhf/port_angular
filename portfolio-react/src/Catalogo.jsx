import { useEffect, useState } from 'react';
import { API } from './api.js';
import Secao from './Secao.jsx';

export default function Catalogo() {
  const [tecnologias, setTecnologias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const controle = new AbortController();

    async function carregar() {
      try {
        const resposta = await fetch(`${API}/api/tecnologias`, { signal: controle.signal });
        if (!resposta.ok) throw new Error('Falha ao consultar o catálogo.');
        setTecnologias(await resposta.json());
      } catch {
        if (!controle.signal.aborted) setErro('Não consegui carregar o catálogo de tecnologias.');
      } finally {
        if (!controle.signal.aborted) setCarregando(false);
      }
    }

    carregar();
    return () => controle.abort();
  }, []);

  return (
    <Secao id="catalogo" titulo="Catálogo de tecnologias">
      {carregando && <p role="status">Carregando tecnologias…</p>}
      {erro && <p className="erro" role="alert">{erro}</p>}
      {!carregando && !erro && tecnologias.length === 0 && <p>Nenhuma tecnologia cadastrada.</p>}
      <ul className="tecnologias">
        {tecnologias.map((tecnologia) => (
          <li key={tecnologia.id}>
            <strong>{tecnologia.nome}</strong> · {tecnologia.categoria}
            <p>{tecnologia.descricao}</p>
          </li>
        ))}
      </ul>
    </Secao>
  );
}

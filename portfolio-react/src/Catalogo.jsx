import { useEffect, useState } from 'react';
import { API, carregarReserva } from './api.js';
import Secao from './Secao.jsx';

export default function Catalogo() {
  const [tecnologias, setTecnologias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [reserva, setReserva] = useState(false);

  useEffect(() => {
    const controle = new AbortController();

    async function carregar() {
      try {
        if (!API) throw new Error('API indisponível.');
        const resposta = await fetch(`${API}/api/tecnologias`, {
          signal: AbortSignal.any([controle.signal, AbortSignal.timeout(8000)]),
        });
        if (!resposta.ok) throw new Error('Falha ao consultar o catálogo.');
        setTecnologias(await resposta.json());
      } catch {
        if (controle.signal.aborted) return;
        try {
          const copia = await carregarReserva('tecnologias-reserva.json', controle.signal);
          setTecnologias(copia);
          setReserva(true);
        } catch {
          if (!controle.signal.aborted) setErro('Não consegui carregar o catálogo nem a cópia de reserva.');
        }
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
      {reserva && <p role="status">API indisponível. Mostrando uma cópia de reserva do catálogo.</p>}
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

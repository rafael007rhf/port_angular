import CardProjeto from './CardProjeto.jsx';
import Secao from './Secao.jsx';
import Contato from './Contato.jsx';
import Catalogo from './Catalogo.jsx';
import { API, carregarReserva } from './api.js';
import { useEffect, useState } from 'react';

export default function Inicio() {
  const [projetos, setProjetos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [reserva, setReserva] = useState(false);

  useEffect(() => {
    const controle = new AbortController();

    async function carregar() {
      try {
        if (!API) throw new Error('API indisponível.');
        const resposta = await fetch(`${API}/api/projetos`, {
          signal: AbortSignal.any([controle.signal, AbortSignal.timeout(8000)]),
        });
        if (!resposta.ok) throw new Error('Falha ao consultar os projetos.');
        setProjetos(await resposta.json());
      } catch {
        if (controle.signal.aborted) return;
        try {
          const copia = await carregarReserva('projetos-reserva.json', controle.signal);
          setProjetos(copia);
          setReserva(true);
        } catch {
          if (!controle.signal.aborted) setErro('Não consegui carregar os projetos nem a cópia de reserva.');
        }
      } finally {
        if (!controle.signal.aborted) setCarregando(false);
      }
    }

    carregar();
    return () => controle.abort();
  }, []);

  return (
    <>
      <section className="apresentacao" id="inicio" aria-labelledby="titulo-inicio">
        <p className="sobretitulo">PORTFÓLIO · 2026</p>
        <h2 id="titulo-inicio">Ideias que viram<br /><span>código.</span></h2>
        <p>Sou Rafael Freire, estudante de Informática no IFPR. Aqui compartilho o que estou construindo e aprendendo em desenvolvimento web.</p>
        <a className="botao" href="#projetos">Conheça meus projetos <span aria-hidden="true">↓</span></a>
      </section>
      <Secao id="sobre" titulo="Aprender construindo.">
        <p className="texto-sobre">Do primeiro componente à API com banco de dados: cada etapa deste portfólio registra a evolução do meu trabalho na disciplina de Desenvolvimento Web II.</p>
      </Secao>
      <Secao id="projetos" titulo="Projetos">
        {carregando && <p role="status">Carregando projetos…</p>}
        {reserva && <p role="status">API indisponível. Mostrando uma cópia de reserva dos projetos.</p>}
        {erro && <p className="erro" role="alert">{erro}</p>}
        {!carregando && !erro && projetos.length === 0 && <p>Nenhum projeto publicado ainda.</p>}
        <div className="cards">
          {projetos.map((projeto) => <CardProjeto key={projeto.id} projeto={projeto} />)}
        </div>
      </Secao>
      <Catalogo />
      <Contato />
    </>
  );
}

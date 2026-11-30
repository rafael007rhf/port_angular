import Cabecalho from './Cabecalho.jsx';
import CardProjeto from './CardProjeto.jsx';
import Rodape from './Rodape.jsx';
import Secao from './Secao.jsx';
import Contato from './Contato.jsx';
import projetos from './projetos.js';

export default function App() {
  return (
    <>
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>
      <Cabecalho />
      <main id="conteudo">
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
          <p>Três partes do mesmo percurso: interface, dados e novas ferramentas.</p>
          <div className="cards">
            {projetos.map((projeto) => <CardProjeto key={projeto.id} projeto={projeto} />)}
          </div>
        </Secao>
        <Contato />
      </main>
      <Rodape />
    </>
  );
}

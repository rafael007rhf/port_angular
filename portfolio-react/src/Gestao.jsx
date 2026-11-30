import { useCallback, useEffect, useState } from 'react';
import { pedirApi } from './api.js';

const chaveToken = 'port_angular_token';
const projetoVazio = { nome: '', descricao: '', tecnologias: '', ano: '', link_github: '' };

function Login({ aviso, onLogin }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [entrando, setEntrando] = useState(false);
  const [erro, setErro] = useState('');

  async function entrar(evento) {
    evento.preventDefault();
    setEntrando(true);
    setErro('');
    try {
      const dados = await pedirApi('/login', { method: 'POST', dados: { email, senha } });
      if (!dados?.token) throw new Error('O login não retornou um token.');
      onLogin(dados.token);
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setEntrando(false);
    }
  }

  return (
    <form className="formulario" onSubmit={entrar}>
      <p>Entre com a conta do dono do portfólio.</p>
      {aviso && <p role="status">{aviso}</p>}
      <label>E-mail
        <input type="email" autoComplete="username" required value={email}
          onChange={(evento) => setEmail(evento.target.value)} />
      </label>
      <label>Senha
        <input type="password" autoComplete="current-password" required value={senha}
          onChange={(evento) => setSenha(evento.target.value)} />
      </label>
      <button type="submit" className="botao" disabled={entrando}>{entrando ? 'Entrando…' : 'Entrar'}</button>
      {erro && <p className="erro" role="alert">{erro}</p>}
    </form>
  );
}

function ProjetosGestao({ token, sair, sessaoExpirada }) {
  const [projetos, setProjetos] = useState([]);
  const [campos, setCampos] = useState(projetoVazio);
  const [edicao, setEdicao] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    const controle = new AbortController();
    pedirApi('/projetos/todos', { token, signal: controle.signal })
      .then(setProjetos)
      .catch((falha) => {
        if (controle.signal.aborted) return;
        if (falha.status === 401) sessaoExpirada();
        else setErro(falha.message);
      })
      .finally(() => {
        if (!controle.signal.aborted) setCarregando(false);
      });
    return () => controle.abort();
  }, [token, sessaoExpirada]);

  function atualizarCampo(evento) {
    const { name, value } = evento.target;
    setCampos((atuais) => ({ ...atuais, [name]: value }));
  }

  function limpar() {
    setCampos(projetoVazio);
    setEdicao(null);
  }

  function editar(projeto) {
    setEdicao(projeto);
    const { nome, descricao, tecnologias, ano, link_github } = projeto;
    setCampos({ nome, descricao, tecnologias, ano, link_github: link_github ?? '' });
    setErro('');
    setAviso('');
  }

  async function escrever(acao) {
    setOcupado(true);
    setErro('');
    setAviso('');
    try {
      await acao();
    } catch (falha) {
      if (falha.status === 401) sessaoExpirada();
      else setErro(falha.message);
    } finally {
      setOcupado(false);
    }
  }

  function salvar(evento) {
    evento.preventDefault();
    const dados = { ...campos, ano: Number(campos.ano) };
    if (edicao) dados.status = edicao.status;
    escrever(async () => {
      const resultado = await pedirApi(edicao ? `/projetos/${edicao.id}` : '/projetos', {
        method: edicao ? 'PUT' : 'POST', token, dados,
      });
      setProjetos((atuais) => edicao
        ? atuais.map((projeto) => projeto.id === edicao.id ? { ...projeto, ...dados } : projeto)
        : [...atuais, { ...dados, id: resultado.id, status: 'publicado' }]);
      setAviso(edicao ? 'Projeto atualizado.' : 'Projeto cadastrado.');
      limpar();
    });
  }

  function excluir(projeto) {
    if (!window.confirm(`Excluir “${projeto.nome}”?`)) return;
    escrever(async () => {
      await pedirApi(`/projetos/${projeto.id}`, { method: 'DELETE', token });
      setProjetos((atuais) => atuais.filter(({ id }) => id !== projeto.id));
      if (edicao?.id === projeto.id) limpar();
      setAviso('Projeto excluído.');
    });
  }

  return (
    <>
      <button type="button" onClick={sair} disabled={ocupado}>Sair</button>
      <h3>{edicao ? 'Editar projeto' : 'Novo projeto'}</h3>
      <form className="formulario" onSubmit={salvar}>
        <label>Nome
          <input name="nome" required maxLength={120} value={campos.nome} onChange={atualizarCampo} />
        </label>
        <label>Descrição
          <textarea name="descricao" value={campos.descricao} onChange={atualizarCampo} />
        </label>
        <label>Tecnologias
          <input name="tecnologias" maxLength={200} value={campos.tecnologias} onChange={atualizarCampo} />
        </label>
        <label>Ano
          <input name="ano" type="number" required min={1901} max={2155} value={campos.ano} onChange={atualizarCampo} />
        </label>
        <label>Link do GitHub
          <input name="link_github" type="url" maxLength={300} value={campos.link_github} onChange={atualizarCampo} />
        </label>
        <div className="acoes">
          <button type="submit" className="botao" disabled={ocupado || carregando}>{edicao ? 'Salvar edição' : 'Cadastrar'}</button>
          {edicao && <button type="button" onClick={limpar} disabled={ocupado}>Cancelar</button>}
        </div>
      </form>
      {aviso && <p role="status">{aviso}</p>}
      {erro && <p className="erro" role="alert">{erro}</p>}
      <h3>Projetos cadastrados</h3>
      {carregando && <p role="status">Carregando projetos…</p>}
      {!carregando && !erro && projetos.length === 0 && <p>Nenhum projeto cadastrado.</p>}
      <ul className="lista-gestao">
        {projetos.map((projeto) => (
          <li key={projeto.id}>
            <span>{projeto.nome} · {projeto.ano} · {projeto.status}</span>
            <div className="acoes">
              <button type="button" onClick={() => editar(projeto)} disabled={ocupado}>Editar</button>
              <button type="button" onClick={() => excluir(projeto)} disabled={ocupado}>Excluir</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Gestao() {
  const [token, setToken] = useState(() => localStorage.getItem(chaveToken) ?? '');
  const [aviso, setAviso] = useState('');

  function entrar(novoToken) {
    localStorage.setItem(chaveToken, novoToken);
    setAviso('');
    setToken(novoToken);
  }

  function sair() {
    localStorage.removeItem(chaveToken);
    setAviso('');
    setToken('');
  }

  const sessaoExpirada = useCallback(() => {
    localStorage.removeItem(chaveToken);
    setAviso('Sua sessão expirou. Entre de novo para continuar.');
    setToken('');
  }, []);

  return (
    <section className="pagina">
      <h2>Gestão do portfólio</h2>
      {token
        ? <ProjetosGestao token={token} sair={sair} sessaoExpirada={sessaoExpirada} />
        : <Login aviso={aviso} onLogin={entrar} />}
    </section>
  );
}

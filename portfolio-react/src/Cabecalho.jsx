import { Link } from 'react-router-dom';

export default function Cabecalho() {
  return (
    <header>
      <div className="barra">
        <Link className="marca" to="/" aria-label="Rafael Freire — início">RF<span>.</span></Link>
        <h1>Rafael Freire</h1>
        <nav aria-label="Navegação principal">
          <Link to="/">Início</Link>
          <Link to="/gestao">Gestão</Link>
        </nav>
      </div>
    </header>
  );
}

import { useState } from 'react';
import Secao from './Secao.jsx';

export default function Contato() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [aviso, setAviso] = useState('');

  function enviar(evento) {
    evento.preventDefault();
    if (!nome.trim() || !mensagem.trim()) {
      setAviso('Preencha seu nome e a mensagem.');
      return;
    }
    setAviso(`Obrigado, ${nome.trim()}! O formulário foi preenchido. Esta versão só simula o envio.`);
    setNome('');
    setEmail('');
    setMensagem('');
  }

  return (
    <Secao id="contato" titulo="Contato">
      <form className="formulario" onSubmit={enviar}>
        <label>Seu nome
          <input required value={nome} onChange={(evento) => setNome(evento.target.value)} />
        </label>
        <label>Seu e-mail
          <input required type="email" value={email} onChange={(evento) => setEmail(evento.target.value)} />
        </label>
        <label>Mensagem
          <textarea required maxLength={500} value={mensagem} onChange={(evento) => setMensagem(evento.target.value)} />
        </label>
        <small>{mensagem.length}/500 caracteres</small>
        <button className="botao" type="submit">Enviar</button>
        <p role="status">{aviso}</p>
      </form>
    </Secao>
  );
}

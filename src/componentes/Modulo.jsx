import Icone from "./Icone.jsx";
import { useLoja } from "../servicos/loja.js";

// Módulo do mosaico: cabeçalho com título e link "Ver todos" opcional.
export default function Modulo({ titulo, id, link, rotuloLink = "Ver todos", className = "", acao, children }) {
  const idTitulo = id || `mod-${titulo.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section className={`modulo ${className}`} aria-labelledby={idTitulo}>
      <header className="modulo-cabeca">
        <h2 id={idTitulo}>{titulo}</h2>
        {acao}
        {link && (
          <a href={link} className="link-seta">
            {rotuloLink} <Icone nome="seta" tamanho={14} />
          </a>
        )}
      </header>
      {children}
    </section>
  );
}

// Estados de carregamento e erro compartilhados pelas páginas.
export function EstadoCatalogo({ linhas = 4 }) {
  const { carregando, erro, recarregar } = useLoja();
  if (erro) {
    return (
      <div className="estado estado-erro" role="alert">
        <strong>O catálogo não carregou.</strong>
        <p>{erro}</p>
        <button className="botao botao-primario" onClick={recarregar}>Tentar de novo</button>
      </div>
    );
  }
  if (carregando) {
    return (
      <ul className="esqueleto" aria-label="Carregando">
        {Array.from({ length: linhas }).map((_, i) => <li key={i} />)}
      </ul>
    );
  }
  return null;
}

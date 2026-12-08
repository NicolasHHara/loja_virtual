// Conjunto de ícones em traço de 1,5 px, desenhados para a loja.
const caminhos = {
  busca: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></>,
  sacola: <><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></>,
  inicio: <><path d="M4 10.5 12 4l8 6.5" /><path d="M6 9v11h12V9" /></>,
  grade: <><rect x="4" y="4" width="6.5" height="6.5" /><rect x="13.5" y="4" width="6.5" height="6.5" /><rect x="4" y="13.5" width="6.5" height="6.5" /><rect x="13.5" y="13.5" width="6.5" height="6.5" /></>,
  comparar: <><path d="M8 4v16M16 4v16" /><path d="M4 8h4M16 12h4M4 16h4" /></>,
  seta: <path d="m9 5 7 7-7 7" />,
  voltar: <path d="m15 5-7 7 7 7" />,
  fechar: <path d="M6 6l12 12M18 6 6 18" />,
  mais: <path d="M12 5v14M5 12h14" />,
  menos: <path d="M5 12h14" />,
  filtro: <><path d="M4 6h16M7 12h10M10 18h4" /></>,
  carteira: <><rect x="3.5" y="6" width="17" height="13" /><path d="M3.5 10h17M15 14.5h2" /></>,
  certo: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  lixo: <><path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13" /></>,
};

export default function Icone({ nome, tamanho = 20, titulo }) {
  return (
    <svg
      className="icone"
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={titulo ? undefined : true}
      role={titulo ? "img" : undefined}
      aria-label={titulo}
    >
      {caminhos[nome]}
    </svg>
  );
}

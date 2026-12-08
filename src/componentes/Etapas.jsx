// Etapas da compra: uma sequência real, por isso numerada.
const nomes = ["Sacola", "Seus dados", "Pagamento", "Concluído"];

export default function Etapas({ atual }) {
  return (
    <ol className="etapas" aria-label="Etapas da compra">
      {nomes.map((nome, i) => (
        <li key={nome} className={i < atual ? "feita" : ""} aria-current={i === atual ? "step" : undefined}>
          <span className="etapa-num">{i + 1}</span>
          {nome}
        </li>
      ))}
    </ol>
  );
}

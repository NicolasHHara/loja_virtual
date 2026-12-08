export default function Rodape() {
  return (
    <footer className="rodape">
      <div className="largura rodape-grade">
        <div>
          <p className="marca-nome">bancada</p>
          <p>Loja acadêmica de peças para a mesa de estudos. React no front-end, API REST em PHP e MySQL no back-end.</p>
        </div>
        <div>
          <h2>Compra</h2>
          <ul>
            <li>O pagamento é só uma simulação.</li>
            <li>Use nome e e-mail fictícios.</li>
            <li>Pedidos aprovados baixam o estoque.</li>
          </ul>
        </div>
        <div>
          <h2>Projeto</h2>
          <ul>
            <li>Atividade Loja Virtual: React + API REST</li>
            <li>Material de apoio: Projeto Órbita</li>
            <li>© {new Date().getFullYear()} Bancada</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

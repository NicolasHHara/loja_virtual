import { useEffect, useId, useState } from "react";
import { useLoja } from "../servicos/loja.js";
import { formatarMoeda } from "../servicos/carrinho.js";

// Quanto o estudante pode gastar. O valor vale para a loja toda.
export default function CampoOrcamento({ compacto = false }) {
  const { orcamento, setOrcamento, restante } = useLoja();
  const [texto, setTexto] = useState(orcamento ? String(orcamento) : "");
  const id = useId();

  useEffect(() => setTexto(orcamento ? String(orcamento) : ""), [orcamento]);

  const aplicar = (valor) => setOrcamento(Math.max(0, Number(String(valor).replace(/\D/g, "")) || 0));

  return (
    <div className={`orcamento ${compacto ? "orcamento-compacto" : ""}`}>
      <label htmlFor={id}>Quanto você pode gastar?</label>
      <div className="orcamento-campo">
        <span aria-hidden="true">R$</span>
        <input
          id={id}
          inputMode="numeric"
          placeholder="Sem limite"
          value={texto}
          onChange={(e) => setTexto(e.target.value.replace(/\D/g, "").slice(0, 6))}
          onBlur={(e) => aplicar(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && aplicar(e.currentTarget.value)}
        />
        {orcamento > 0 && (
          <button type="button" className="link-acao" onClick={() => setOrcamento(0)}>Limpar</button>
        )}
      </div>
      {!compacto && (
        <p className={`orcamento-sobra ${restante !== null && restante < 0 ? "passa" : ""}`}>
          {restante === null
            ? "A loja marca o que passa do valor."
            : restante >= 0
              ? `Sobram ${formatarMoeda(restante)} depois da sacola.`
              : `A sacola passou ${formatarMoeda(-restante)}.`}
        </p>
      )}
    </div>
  );
}

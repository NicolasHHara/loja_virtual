// Roteamento mínimo por hash (#/produto/3, #/catalogo?categoria=2&q=fone).
// Evita dependência extra e funciona servido de qualquer pasta do Apache.
import { useEffect, useState } from "react";

function lerRota() {
  const bruto = window.location.hash.replace(/^#/, "") || "/";
  const [caminho, busca = ""] = bruto.split("?");
  const partes = caminho.split("/").filter(Boolean);
  return { pagina: partes[0] || "inicio", id: partes[1] ? Number(partes[1]) : null, params: new URLSearchParams(busca) };
}

export function useRota() {
  const [rota, setRota] = useState(lerRota);
  useEffect(() => {
    const aoMudar = () => {
      setRota(lerRota());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", aoMudar);
    return () => window.removeEventListener("hashchange", aoMudar);
  }, []);
  return rota;
}

export function linkCatalogo(filtros = {}) {
  const p = new URLSearchParams();
  Object.entries(filtros).forEach(([k, v]) => v !== undefined && v !== null && v !== "" && v !== false && p.set(k, v));
  const q = p.toString();
  return `#/catalogo${q ? `?${q}` : ""}`;
}

export const ir = (destino) => {
  window.location.hash = destino.replace(/^#/, "");
};

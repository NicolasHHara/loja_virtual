import { createContext, useContext } from "react";

// Estado compartilhado da loja: catálogo, sacola, orçamento e comparação.
export const LojaContexto = createContext(null);
export const useLoja = () => useContext(LojaContexto);

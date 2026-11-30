import type React from "react";
import type { PropsCena } from "./Documentario";
import { CenaCela, CenaMapa, CenaMultidao, CenaPreso, CenaRebobina } from "./cenasPelotao";
import { CenaAbraco, CenaChamada, CenaCitacao, CenaCzar, CenaDuplo, CenaFrio, CenaIdiota, CenaLivro, CenaLoucura, CenaRitual, CenaSentenca, CenaSiberia, CenaTambor } from "./cenasPelotao2";
import { CenaAbertura, CenaConta, CenaFarsa, CenaNome, CenaPostes, CenaSegredo } from "./cenasPraca";

// Cenas do piloto (doc-pelotao), pelo `tipo` de cada batida em documentarios.json.
export const CENAS_PELOTAO: Record<string, React.FC<PropsCena>> = {
  abertura: CenaAbertura,
  conta: CenaConta,
  nome: CenaNome,
  segredo: CenaSegredo,
  rebobina: CenaRebobina,
  preso: CenaPreso,
  cela: CenaCela,
  mapa: CenaMapa,
  multidao: CenaMultidao,
  frio: CenaFrio,
  sentenca: CenaSentenca,
  ritual: CenaRitual,
  postes: CenaPostes,
  abraco: CenaAbraco,
  tambor: CenaTambor,
  czar: CenaCzar,
  farsa: CenaFarsa,
  loucura: CenaLoucura,
  siberia: CenaSiberia,
  citacao: CenaCitacao,
  idiota: CenaIdiota,
  duplo: CenaDuplo,
  livro: CenaLivro,
  chamada: CenaChamada,
};

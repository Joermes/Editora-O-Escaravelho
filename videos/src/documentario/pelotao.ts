import type React from "react";
import type { PropsCena } from "./Documentario";
import { CenaCarta, CenaCela, CenaMapa, CenaMultidao, CenaPreso, CenaRebobina, CenaRelogio } from "./cenasPelotao";
import { CenaAbraco, CenaChamada, CenaCitacao, CenaCzar, CenaDuplo, CenaFarsa, CenaFrio, CenaIdiota, CenaLivro, CenaLoucura, CenaMira, CenaPartido, CenaPostes, CenaRitual, CenaSentenca, CenaSexto, CenaSiberia, CenaTambor } from "./cenasPelotao2";

// Cenas do piloto (doc-pelotao), pelo `tipo` de cada batida em documentarios.json.
export const CENAS_PELOTAO: Record<string, React.FC<PropsCena>> = {
  relogio: CenaRelogio,
  carta: CenaCarta,
  rebobina: CenaRebobina,
  preso: CenaPreso,
  cela: CenaCela,
  mapa: CenaMapa,
  multidao: CenaMultidao,
  frio: CenaFrio,
  sentenca: CenaSentenca,
  ritual: CenaRitual,
  postes: CenaPostes,
  mira: CenaMira,
  sexto: CenaSexto,
  abraco: CenaAbraco,
  tambor: CenaTambor,
  czar: CenaCzar,
  farsa: CenaFarsa,
  loucura: CenaLoucura,
  siberia: CenaSiberia,
  citacao: CenaCitacao,
  idiota: CenaIdiota,
  partido: CenaPartido,
  duplo: CenaDuplo,
  livro: CenaLivro,
  chamada: CenaChamada,
};

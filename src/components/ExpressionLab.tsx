import { useState } from "react";
import { expressionStudy, studies } from "../expression";
import { Instrument } from "./Instrument";

export function ExpressionLab() {
  const [index, setIndex] = useState(0);
  return (
    <section>
      <h2>Interpretación expresiva</h2>
      <div className="controls">
        <label>
          Técnica{" "}
          <select aria-label="Técnica" value={index} onChange={(e) => setIndex(+e.target.value)}>
            {studies.map(([name], i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p>{studies[index][2]} Alterna A y B para comparar el mismo compás.</p>
      <Instrument key={index} material={expressionStudy(index)} panelKey="expression" />
    </section>
  );
}

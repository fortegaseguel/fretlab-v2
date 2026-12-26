import { useMemo } from "react";
import { useAccount } from "./account";
import { chordContext, roleHints, roleNames, scaleUses } from "./chord-functions";
import { chordShapes, scaleChords, sonorities } from "./chord-library";
import { openLogin } from "./components/AccountMenu";
import { ChordDiagram } from "./components/ChordDiagram";
import type { ResumePoint } from "./components/CourseHome";
import { HomeDemo } from "./components/HomeDemo";
import { NewsBar } from "./components/NewsBar";
import { openLessonById } from "./lesson-finder";
import { blocks, chaptersOf, courseChapters, courseOrder, entries as goals } from "./pedagogy/sequence";
import { openReference } from "./reference";
import { scaleById } from "./scale-lore";
import { layerLessons } from "./units/layers";
import "./home.css";

const first = layerLessons[0];
const steps = [
  ["Ya tienes", first.have],
  ["Sumas", first.add],
  ["Qué cambia al oírlo", first.change],
];
const seventh = sonorities.find((s) => s.id === "seventh")!;
const major = scaleById("");
const family = scaleChords(0, major.notes, seventh);
const chord = family[4];
const use = scaleUses(0, major.id, family, seventh)[4];
const elsewhere = chordContext(chord, seventh).places.slice(1, 4);
const entries = [
  "Empiezo desde cero",
  "Quiero entender los acordes",
  "Ya improviso con pentatónicas",
  "Quiero tocar blues, funk o bossa",
].map((label) => goals.find((g) => g.label === label)!);
const studied = blocks.slice(1);

function Shot({ name, theme, alt }: { name: string; theme: string; alt: string }) {
  return (
    <img
      className="home-shot"
      src={`/home/${name}-${theme === "light" ? "light" : "dark"}.webp`}
      alt={alt}
      width={1280}
      height={800}
      loading="lazy"
    />
  );
}

/** The front door: what FretLab is, how it teaches and where to enter. */
export function Home({
  theme,
  resume,
  onChapter,
  onResume,
  onSpace,
}: {
  theme: string;
  resume: ResumePoint | null;
  onChapter: (chapter: string) => void;
  onResume: () => void;
  onSpace: (space: string) => void;
}) {
  const { user, login } = useAccount();
  const shape = useMemo(() => chordShapes(chord, [2], 2, 8)[0], []);
  return (
    <div className="home">
      <NewsBar />
      <div className="home-hero">
        <header>
          <h1>¿Qué nota toco sobre este acorde?</h1>
          <p className="lede">
            FretLab te ayuda a contestarlo con la guitarra en las manos. Empiezas con una sola nota, la oyes
            sobre los acordes y sumas la siguiente cuando la primera ya es tuya.
          </p>
          <div className="home-actions">
            {resume ? (
              <>
                <button className="primary cta" onClick={onResume}>
                  {user ? "Seguir, " + user.name.split(" ")[0] : "Seguir donde estabas"}
                </button>
                <span className="muted">{resume.title}</span>
              </>
            ) : (
              <>
                <button className="primary cta" onClick={() => openLessonById("que-es-fretlab")}>
                  Empezar por el Capítulo 0
                </button>
                <button onClick={() => openLessonById("primera-experiencia")}>Tocar ya</button>
                <button onClick={() => onSpace("study")}>Ver todas las lecciones</button>
              </>
            )}
          </div>
        </header>
        <HomeDemo onChapter={onChapter} />
      </div>

      <section className="home-method">
        <h2>Una cosa nueva cada vez</h2>
        <p className="home-text">
          Cada lección se abre con tres frases. Así sabes de dónde partes y qué vas a escuchar. Esta es la
          primera:
        </p>
        <dl>
          {steps.map(([title, text]) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <p className="home-text">
          Después viene tu parte: un gesto con la guitarra, una pregunta con la respuesta guardada y un juego
          para improvisar con lo que acabas de sumar.
        </p>
      </section>

      <section className="home-feature">
        <div>
          <h2>Lo ves, lo oyes y lo tocas</h2>
          <p className="home-text">
            El mástil, la tablatura y la partitura suenan juntos. Cada nota dice qué papel tiene en el acorde.
          </p>
          <ul>
            <li>Baja el tempo, repite unos compases o calla una voz para tocarla tú.</li>
            <li>Cambia de tonalidad o elige la zona del mástil donde te queda cómodo.</li>
            <li>Cierra la lección improvisando sobre una base o una canción.</li>
          </ul>
          <button onClick={() => onSpace("study")}>Abrir las lecciones</button>
        </div>
        <Shot
          name="lesson"
          theme={theme}
          alt="Una lección: mástil con las notas del acorde, tablatura y partitura"
        />
      </section>

      <section className="home-feature reverse">
        <div>
          <h2>Un laboratorio para tus preguntas</h2>
          <p className="home-text">
            ¿Y si cambio este acorde? ¿Y si pongo otra escala? En el Playground lo pruebas y lo escuchas.
          </p>
          <ul>
            <li>Compara escalas, construye acordes y crea progresiones.</li>
            <li>Pon acordes debajo de una melodía, o hazla más simple o más rica.</li>
            <li>Encuentra cada tríada en las cinco formas CAGED.</li>
          </ul>
          <button onClick={() => onSpace("playground")}>Abrir el Playground</button>
        </div>
        <Shot
          name="playground"
          theme={theme}
          alt="El Playground: herramientas para explorar escalas y acordes en el mástil"
        />
      </section>

      <section className="home-feature">
        <div>
          <h2>Cada acorde te dice para qué sirve</h2>
          <p className="home-text">
            La consulta se abre encima de lo que estés haciendo. Busca un acorde y verás su función, adónde
            suele ir y en qué otras tonalidades funciona.
          </p>
          <button onClick={() => openReference({ tab: "chords", root: 0, scale: major.id })}>
            Consultar los acordes
          </button>
        </div>
        <div className="home-chord">
          {shape && <ChordDiagram shape={shape} name={chord.name} />}
          <div>
            <h3>{chord.name}</h3>
            <p>
              <strong>{roleNames[use.role]}</strong> en {use.key}: {roleHints[use.role]}.
            </p>
            <p className="muted">También es:</p>
            <ul>
              {elsewhere.map((p) => (
                <li key={p.degree + p.key}>
                  {p.degree} de {p.key}, {p.note}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="home-feature reverse">
        <div>
          <h2>Trae tu música</h2>
          <p className="home-text">
            Importa un archivo de Guitar Pro y practícalo en FretJam, con el mismo mástil y los mismos
            controles que en las lecciones.
          </p>
          <ul>
            <li>Transpórtalo o quédate solo con la voz de arriba. El original no se toca.</li>
            <li>Guarda tus versiones en tu biblioteca, junto a lo que crees en el Playground.</li>
          </ul>
          <button onClick={() => onSpace("library")}>Abrir mi biblioteca</button>
        </div>
        <Shot
          name="jam"
          theme={theme}
          alt="FretJam: una pieza con mástil, tablatura y versiones para practicar"
        />
      </section>

      <section>
        <h2>De una nota a tu propio solo</h2>
        <p className="home-text">
          Un capítulo de bienvenida, {studied.length} bloques, {courseChapters.length - 1} capítulos y{" "}
          {courseOrder.length} lecciones. Es un camino, no una obligación: entra por donde quieras.
        </p>
        <ol className="home-levels">
          {blocks.map((b) => (
            <li key={b.n}>
              <button onClick={() => openLessonById(chaptersOf(b.n)[0].lessons[0])}>
                <strong>{b.n === 0 ? "Capítulo 0 · " + b.title : b.n + ". " + b.title}</strong>
                <span>{b.question}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="home-entries" role="group" aria-label="Entrar según lo que buscas">
          {entries.map((g) => (
            <button key={g.label} onClick={() => openLessonById(g.lesson)}>
              {g.label}
            </button>
          ))}
        </div>
      </section>

      <section className="home-account">
        <h2>{user ? "Tu avance va contigo" : "Tu avance te espera"}</h2>
        {user ? (
          <p className="home-text">
            Las lecciones que practicas y las piezas que guardas están en tu cuenta. Entra desde otro
            dispositivo y sigue en el mismo sitio.
          </p>
        ) : login ? (
          <>
            <p className="home-text">
              Crea una cuenta con un usuario y una contraseña, y tus lecciones y tus piezas te seguirán a
              cualquier dispositivo. Cada persona tiene lo suyo, aunque compartan el ordenador.
            </p>
            <div className="home-actions">
              <button className="primary" onClick={() => openLogin("register")}>
                Crear mi cuenta
              </button>
              <button onClick={() => openLogin()}>Ya tengo cuenta</button>
            </div>
            <p className="muted">¿Prefieres no entrar? Todo funciona igual y se guarda en este navegador.</p>
          </>
        ) : (
          <p className="home-text">
            Las lecciones que practicas y las piezas que guardas se quedan en este navegador. Vuelve cuando
            quieras y sigue en el mismo sitio.
          </p>
        )}
      </section>
    </div>
  );
}

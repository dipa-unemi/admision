# Dashboard del Examen de Admisión - UNEMI

Tablero de resultados del examen de admisión de la Universidad Estatal de Milagro,
proceso 2S 2026: 38.536 postulantes inscritos en 44 carreras de las cuatro facultades,
en modalidad en línea, presencial, semipresencial e híbrida.

**Ver el dashboard:** https://dipa-unemi.github.io/admision/

## Qué muestra

| Vista | Qué responde |
|---|---|
| Vista general | Del registro al examen (inscritos, habilitados, rindieron y alcanzaron el mínimo de 500 puntos), la distribución del puntaje, el resultado por facultad y por modalidad, y el logro por materia |
| 1. Resultados por carrera | Inscritos, habilitados, cuántos rindieron y qué porcentaje alcanzó 500 puntos o más en cada carrera, ordenadas de menor a mayor |
| 2. Materias del examen | Logro en Matemáticas y Lógica, Lenguaje y Comunicación, Ciencias Naturales y Ciencias Sociales e Historia, con un mapa de calor carrera × materia |
| 3. Distribución de puntajes | Postulantes por rango de 100 puntos, estadísticos del puntaje y resultado del examen según la nota de grado del bachillerato |
| 4. Perfil del postulante | Resultados por género, etnia, discapacidad, condición socioeconómica, vulnerabilidad, cuadro de honor y provincia |
| 5. Aplicación del examen | Días y horas en que se rindió el examen y preguntas sin responder |
| Metodología | Fuentes, criterios y definiciones |

## Cómo se usa

- **Filtros superiores:** facultad, modalidad y carrera. La facultad y la modalidad acotan
  la lista de carreras; sin elegir carrera se ve toda la universidad, la facultad o la
  modalidad. El perfil del postulante y la aplicación del examen no se desagregan por
  carrera: con una carrera elegida muestran su facultad y modalidad.
- **Filtro cruzado:** al pulsar una facultad, una modalidad o una carrera en un gráfico o
  una tabla, todo el tablero pasa a esa selección.
- **Perfil del postulante** tiene un selector de variable (género, etnia, discapacidad...).
- El ícono **i** de cada indicador explica qué mide y de dónde sale.
- La dirección de la página guarda la vista y los filtros: se puede compartir un enlace
  a una selección concreta.

## Criterios

- Cada postulante se cuenta una vez, en la carrera de su **primera opción**.
- Solo los postulantes **habilitados** (incluidos los condicionados) pueden rendir el
  examen. El puntaje es el oficial registrado en el SGA; el puntaje por materia sale del
  aula virtual de admisión (Moodle).
- El mínimo para continuar en el proceso es de **500 de 1.000 puntos** (art. 20 del
  Reglamento de Admisión y Nivelación de la UNEMI).

Los datos son agregados por facultad, modalidad y carrera: el tablero no contiene
información de personas (ni nombres ni cédulas). Los resultados de grupos con menos de 10
postulantes que rindieron el examen no se publican (con supresión complementaria, para que
no puedan deducirse restando) y las categorías del perfil con menos de 10 inscritos se
agrupan en «Otros». Estos umbrales se aplican al generar `data/adm-data.js`, no solo en la
pantalla.

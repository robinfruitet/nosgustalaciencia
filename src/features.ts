// Contenido aún no listo (Robin, 14/12): se oculta sin borrar los componentes.
// Para volver a mostrar algo, basta con poner su interruptor a true.
export const FEATURES = {
  /** Fichas de proyecto: enlace «Ver más», ventana con detalles y URL /proyectos/<id>/ (también en el sitemap) */
  projectSheets: true,
  /** Equipo por ciudad en el mapa: enlace «Ver el equipo» y su ventana */
  cityTeams: true,
  /** Equipos sin nombres todavía: false = el enlace «Ver el equipo» se oculta en esa ciudad hasta que llegue un nombre real;
   *  true = se muestra igual, con burbujas grises «Nombre por confirmar» */
  cityTeamsPlaceholders: false,
};

export default function ES(props: {
  site: { name: string; hostname: string }
}) {
  return (
    <>
      <h1>Declaración de Divulgación 2257</h1>
      <br />
      <span style={{ textDecoration: "underline" }}>Introducción</span>: Este
      sitio web cumple con los requisitos de 18 U.S.C. §§2257, 2257A y/o 28
      C.F.R. §75 (&quot;Sección 2257&quot;).
      <br />
      <br />
      <span style={{ textDecoration: "underline" }}>Contenido Conforme</span>:
      Todos los modelos, actores, actrices y otras personas que aparecen en
      cualquier representación visual de conducta sexualmente explícita real o
      simulada que aparece en, o está contenida en, este sitio web tenían más de
      dieciocho (18) años al momento en que se produjo la imagen visual. Los
      registros requeridos para todas las representaciones de conducta
      sexualmente explícita real o simulada por la Sección 2257 están archivados
      con el Custodio de Registros apropiado. <br />
      <br />
      <span style={{ textDecoration: "underline" }}>Contenido Exento</span>:
      Todas las otras representaciones visuales mostradas en este sitio web
      están exentas de la disposición de la Sección 2257 porque: 1) no retratan
      conducta específicamente listada en 18 U.S.C §2256 (2)(A) (i) a (iv); 2)
      no retratan conducta específicamente listada en 18 U.S.C. §2257A producida
      después del 19 de marzo de 2009; 3) no retratan conducta listada en 18
      U.S.C. §2256(2)(A)(v) producida después del 19 de marzo de 2009; 4) las
      representaciones visuales fueron creadas antes del 3 de julio de 1995; o,
      5) esta Compañía no actúa como &quot;productor&quot; con respecto a la
      diseminación de tales imágenes exentas como ese término se define en 28
      C.F.R. §75.1(c).
      <br />
      <br />
      El título de esta obra es: {props.site.name}
      <br />
      <br />
      Todos los registros asociados con las representaciones contenidas aquí,
      requeridos para ser mantenidos por la ley federal, estarán disponibles
      para inspectores autorizados por el Custodio de Registros en la siguiente
      ubicación: <br />
      101 N. Pacific Coast Hwy. #300 El Segundo, CA 90245
      <br />
      <br />
      <p className="cms-sitelink text-center">
        <a href={`https://${props.site.hostname}`}>{props.site.name}</a>
      </p>
    </>
  )
}

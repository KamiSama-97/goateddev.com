---
title: "Exportar un flujo de Architect a YAML: uno o todos"
description: "Cuatro formas de exportar a YAML un flujo de Genesys Cloud: la pantalla de Architect, Archy, la API y CX as Code, y cómo hacer copia de todos los flujos."
date: 2026-12-29
headTitle: "Exportar un flujo de Architect a YAML"
---

Para exportar un solo flujo, ábrelo en Architect, pulsa la flecha junto a **Save**, elige **Export flow** y pon
**Format** en **YAML**. Genesys Cloud™ descarga un archivo `.yaml` y ya está. Para exportar muchos, o hacerlo cada
noche, usa la API de exportación, Archy o CX as Code.

## Qué forma te conviene

| Forma | Va bien para | Ten en cuenta |
|---|---|---|
| Pantalla de Architect | Un flujo, ahora mismo | A mano, flujo a flujo |
| API de exportación | Scripts y copias de seguridad | Tres pasos: crear el trabajo, esperar y descargar |
| Archy | Equipos que ya publican con él | Un flujo por comando |
| CX as Code (Terraform) | Orgs gestionadas como código | Pide la versión 1.61.0 del provider o posterior |

Si lees en un foro que ninguna API pública exporta YAML, mira la fecha.
[Esa respuesta es de 2021](https://community.genesys.com/discussion/export-flow-yaml-api). Hoy el trabajo de
exportación figura entre las [API de Architect](https://developer.genesys.cloud/routing/architect/).

## YAML o i3

El cuadro de exportación ofrece los dos y sirven para cosas distintas.

- **YAML** es texto. Puedes leerlo, buscar en él, comparar dos versiones y guardarlo en Git.
- **i3** es el formato que [pide la opción **Import**](https://help.genesys.cloud/articles/import-export-call-flow/)
  de la pantalla de Architect.

La pega está en el camino de vuelta. El YAML se exporta desde la pantalla, pero Genesys documenta
[Archy como herramienta para importarlo](https://help.genesys.cloud/articles/define-architect-flows-using-yaml/). Si
quien va a restaurar la copia solo usa la pantalla, guarda también una en i3.

Dos detalles del archivo YAML. **Include tracking ID details** es opcional y añade el id de cada acción, útil para
localizar una concreta. Y lo que se hizo con un editor de secuencias sale como una expresión equivalente: funciona
igual, pero deja de ser una secuencia.

## Exportar con la API

Necesitas un cliente OAuth con `architect:jobExport:create` y `architect:jobExport:view`.

**1. Crea el trabajo** con `POST /api/v2/flows/export/jobs`:

```json
{
  "flows": [
    {
      "flow": { "id": "<flowId>", "version": "12.0" },
      "exportType": "Yaml",
      "fileName": "ivr-principal-12"
    }
  ]
}
```

- `flow` admite un `id`, o un `name` junto con un `type` como `INBOUNDCALL`.
- `exportType` acepta `Yaml` (el valor por defecto), `Architect` y `FlowInfoSpec`.
- `fileName` es opcional: letras, números, guiones y guiones bajos, sin la extensión.

**2. Espera.** Repite `GET /api/v2/flows/export/jobs/{jobId}`. El `status` pasa por `Registered` y `Started`, y acaba
en `Success` o `Failure`. Si falla, lee `messages`.

**3. Descarga** el archivo de `downloadUrl`. Es una URL firmada, así que trátala como un secreto: quien la tenga no
necesita otra credencial. Si el trabajo incluía varios flujos, la URL te da un zip.

## Exportar con Archy

Archy es la herramienta de línea de comandos de Genesys para flujos y
[exporta a YAML desde la versión 1.4.0](https://developer.genesys.cloud/devapps/archy/faq):

```sh
archy export --flowName "IVR Principal" --flowType inboundcall --exportType yaml --outputDir copia
```

No olvides `--exportType yaml`:
[por defecto usa el formato `architect`](https://community.genesys.com/discussion/export-existing-architect-callflows-into-yaml-using-archy),
según la ayuda del comando que Genesys publicó en 2021. Esa misma ayuda dice que `--flowVersion` vale `latest` por defecto,
que puede ser más nueva que la publicada. Pon el número cuando quieras una concreta y ejecuta `archy export --help` para ver
qué hace tu versión.

## Copia de seguridad de todos los flujos de la org

La idea es la misma con cualquier herramienta: listar los flujos y exportarlos uno a uno.

1. Lístalos con `GET /api/v2/flows`, leyendo todas las páginas. Quédate con `id`, `name`, `type` y `publishedVersion`.
2. Decide qué guardas. Un flujo sin `publishedVersion` no se ha publicado nunca o se despublicó; expórtalo indicando
   la versión con check-in.
3. Crea los trabajos de exportación. Un trabajo admite varios flujos.
4. Pon en el nombre del archivo el nombre, el tipo y la versión (`fileName` en la API). **Dos flujos de distinto tipo pueden llamarse
   igual**, y con Archy
   [un archivo machacaría al otro](https://developer.genesys.cloud/blog/2021-11-06-exporting-archy-flows-in-bulk/).
5. Guarda los archivos en un repositorio Git. El historial te enseñará qué cambió entre dos copias.

Ese artículo de Genesys genera la lista de comandos de Archy con la CLI de Genesys Cloud. Si usas Terraform, la
[exportación de CX as Code](https://developer.genesys.cloud/blog/2025-03-26-archy-export-cxascode/) también descarga
los YAML cuando pones `use_legacy_architect_flow_exporter` en `false`.

### Lo que esa copia no incluye

El archivo contiene el flujo. No he encontrado una lista oficial de lo que deja fuera, pero esto son recursos aparte en la
API, así que prevé una copia propia:

- las filas de las data tables;
- el audio de las locuciones de usuario;
- las colas, los horarios, las habilidades y las data actions;
- la ruta de llamadas o de mensajes que lleva los contactos al flujo.

Prueba a restaurar en una org de test antes de fiarte de la copia. Ahí es donde aparece la cola o la data action que
falta.

## Exportar flujos pidiéndoselo a Claude

[Centrex](/es/centrex/) le da a Claude la exportación como una sola lectura. Pídelo así:

```text
Exporta a YAML todos los flujos de llamada entrante publicados.
Dime cuántos hay, qué archivos has escrito y qué flujos han fallado.
```

Claude lista los flujos con `getFlows` y llama a `postFlowsExportJobs` una vez por flujo. Centrex crea el trabajo,
espera, descarga el archivo y lo guarda como `<name>-<type>-<version>.yaml` en la carpeta `flows` de tu org, en tu
equipo. Desde una terminal:

```sh
centrex exec postFlowsExportJobs --params '{"body":{"flows":[{"flow":{"id":"<flowId>"}}]}}'
```

- Exporta la versión publicada, salvo que indiques otra en `flow.version`.
- Nunca sobrescribe un archivo. Si el contenido es el mismo, lo deja como está; si es distinto, añade un número al
  nombre.
- La respuesta trae la ruta del archivo, no su contenido, y la URL firmada no se muestra nunca.
- En la org no cambia nada, así que no hay plan que aprobar.

Los límites: un flujo por llamada, solo YAML y sin programador de tareas. Para unas decenas de flujos es cómodo. Para
una copia nocturna de cientos, es mejor un script contra la API.

## Volver a subir un YAML

Archy publica archivos YAML. Centrex también puede, y sin Archy: `postFlowsJobs` pasa por un plan que enseña las
diferencias con el flujo publicado y
[solo se publica cuando lo apruebas](/es/centrex/docs/writing-safely/). Cuidado con el nombre que hay dentro del
archivo: si es distinto, creas un flujo nuevo y el original se queda como estaba.

## Más información

- [La data action funciona en la prueba y falla en el flujo](/es/centrex/blog/data-action-fails-in-flow/)
- [Escribir con seguridad: exportar y publicar flujos](/es/centrex/docs/writing-safely/)
- [Conectar Claude a Genesys Cloud](/es/centrex/claude/)
- [Genesys: Define Architect flows using YAML](https://help.genesys.cloud/articles/define-architect-flows-using-yaml/)
- [Genesys: Export Architect flows with CX as Code](https://developer.genesys.cloud/blog/2025-03-26-archy-export-cxascode/)

---
title: "La data action falla en el flujo de Genesys Cloud pero funciona en la prueba: qué revisar y en qué orden"
description: "La data action pasa la prueba y en Architect sale por Failure. Siete comprobaciones en orden: entradas, vacíos, contrato de salida, borrador y más."
date: 2026-12-29
headTitle: "Data action falla en el flujo de Genesys Cloud"
---

Si una data action de Genesys Cloud™ pasa la prueba y en Architect sale por la ruta Failure, sospecha primero de la
entrada. La prueba usó el valor que escribiste tú; el flujo envió otra cosa: un texto vacío, un teléfono con prefijo, un
nombre con comillas. Una persona de Genesys aconsejó lo mismo en la comunidad en 2022:
[pon en el flujo un valor fijo que sepas que es bueno y vuelve a probar](https://community.genesys.com/discussion/fail-data-actions-architect).

- **Con el valor fijo funciona.** El problema es lo que envía el flujo. Haz las comprobaciones 1 a 3.
- **Sigue fallando.** El problema está en la acción, en su versión o en su respuesta. Ve a las comprobaciones 4 a 7.

## Lee el error antes de cambiar nada

El paso Call Data Action tiene [Failure Outputs](https://help.genesys.cloud/articles/call-data-action/): asígnalos a
variables y el flujo guardará el código y el mensaje del error. Escríbelos en los datos del participante mientras
investigas, junto con las entradas que enviaste. No guardes ahí datos personales.

El código de detalle dice qué lado falló. Genesys describe
[estos grupos de errores](https://help.genesys.cloud/articles/data-action-fails-during-testing/):

| Código en el error | Dónde se rompió | Qué mirar |
| --- | --- | --- |
| `ACTION.AUTHENTICATION` | Al iniciar sesión en el servicio remoto | Las credenciales de la integración |
| `ACTION.PROCESSING` | Dentro de la data action | Plantillas que no son JSON válido, JSONPath, una acción que ya no existe |
| `ACTION.REMOTE_ENDPOINT` | El servicio respondió con un error o se rechazó su certificado | El estado (404, 400...) y el valor enviado |

Un 404 del servicio remoto puede ser una respuesta correcta: ese cliente no está. Aun así, una búsqueda sin resultados
[sale por Failure](https://help.genesys.cloud/articles/data-action-fails-in-interaction-flows/), de modo que el flujo
necesita una rama para «no encontrado».

## Las siete comprobaciones

### 1. Prueba con el valor exacto que envía el flujo

Copia el valor de los datos del participante en la pestaña Test. `Call.Ani` es un clásico: una persona de Genesys
explicó en 2019 que [suele llevar el prefijo `tel:`](https://community.genesys.com/discussion/securedataaction-fails-in-architect-works-fine-in-test-gui)
y que lo habitual es pasar `ToPhoneNumber(Call.Ani)` para quitarlo.

### 2. Prueba también el valor vacío

«Sin valor» puede viajar de tres maneras, y la pestaña Test
[permite reproducirlas todas](https://help.genesys.cloud/articles/test-data-actions-integrations/):

| Qué haces en la prueba | Qué se envía |
| --- | --- |
| Modo Simple, campo sin tocar | El campo no se envía |
| Modo Simple, valor escrito y luego borrado | `""` |
| Modo JSON, campo con `""` | `""` |
| Modo JSON, campo con `null` | `null` |
| Modo JSON, campo sin escribir | El campo no se envía |

En la plantilla de la petición, `${input.name}` escribe el nombre de la propia variable cuando el valor es nulo;
[`$!{input.name}` escribe un texto vacío](https://help.genesys.cloud/articles/velocity-macros-data-actions/). Usa la
segunda forma en los textos opcionales.

### 3. Escapa las entradas

Unas comillas pueden romper el JSON, y un espacio, la URL. Genesys avisa de que
[las variables sin escapar hacen fallar la acción](https://help.genesys.cloud/articles/velocity-macros-data-actions/).
Usa `$esc.jsonEncode()` en un cuerpo JSON y `$esc.uriEncode()` en la URL. La misma página menciona también `$esc.url()`, pero
ese convierte un espacio en `+`, y `$esc.uriEncode()` lo convierte en `%20`.

### 4. Compara los tipos y el contrato de salida

El contrato de entrada solo admite textos, números, booleanos y nulos, sin objetos anidados, y el de salida
[no admite arrays anidados](https://help.genesys.cloud/articles/add-contracts-custom-actions-integrations/).
[La mayoría de las aplicaciones de Genesys Cloud usan datos aplanados](https://help.genesys.cloud/articles/test-data-actions-integrations/),
así que deja marcado **Flatten output** al probar. Después comprueba que cada
variable del paso tiene el tipo del campo al que está asignada.

Si la acción termina bien pero las variables llegan vacías, la respuesta no encaja con el contrato. Un truco del
personal de Genesys (2021): [marca todas las salidas como obligatorias](https://community.genesys.com/discussion/data-action-output-empty-in-call-flow)
mientras depuras; así, un valor que falta se convierte en un fallo visible.

### 5. Pon un valor por defecto en el translation map

Si el servicio omite un campo, el JSONPath no encuentra nada y la acción falla. Un valor por defecto cubre ese caso, pero
[un nulo explícito no usa el valor por defecto](https://help.genesys.cloud/135983/):

```json
{
  "translationMap": {
    "status": "$.status",
    "tier": "$.tier"
  },
  "translationMapDefaults": {
    "tier": "\"none\""
  },
  "successTemplate": "{\"status\": ${status}, \"tier\": ${tier}}"
}
```

Los textos que extrae el mapa ya traen sus comillas. Si añades otras en la plantilla de éxito,
[el resultado no es JSON válido](https://community.genesys.com/discussion/custom-data-action-timeout), como mostró una persona
de Genesys en 2018.

### 6. Comprueba que probaste la versión publicada

La pestaña Test sirve para borradores y para acciones publicadas, y **Viewing**, en la página de la acción,
[cambia entre una y otra](https://help.genesys.cloud/141962). Si corregiste el borrador y lo guardaste con Save Draft, la
versión publicada sigue siendo la antigua hasta que uses Save & Publish. Los contratos quedan fijos al publicar: cambiar
uno exige una acción nueva y un flujo que apunte a ella.

### 7. Comprueba que el flujo apunta a algo que existe

Un flujo publicado puede seguir apuntando a
[una integración desactivada o a una acción borrada](https://help.genesys.cloud/articles/data-action-fails-in-interaction-flows/).
Actualiza el paso y vuelve a publicar el flujo.

Si las siete salen bien, abre un caso en Customer Care con el ID de conversación y el Correlation ID del fallo. En la prueba,
el Correlation ID [aparece junto a la duración total](https://help.genesys.cloud/articles/test-data-actions-integrations/).

## Mira la ejecución real en el modo replay

El [modo replay](https://help.genesys.cloud/articles/use-replay-mode-to-troubleshoot-an-architect-flow/) enseña lo que
pasó en una ejecución anterior. Necesita los datos históricos de ejecución, que vienen
[desactivados por defecto](https://help.genesys.cloud/articles/historical-execution-data-overview/): actívalos, publica
otra vez el flujo y repite la llamada. Solo el nivel All incluye las entradas y salidas de cada acción.

## Pide a Claude que compare la acción y el flujo

[Centrex](/es/centrex/) permite que Claude lea tu org con la Platform API. Es útil en las comprobaciones 3 a 7, que
obligan a mirar varias pantallas a la vez:

```text
La data action "Consultar estado de cuenta" funciona en la prueba y falla en el flujo "IVR principal".
Compara su versión publicada con el borrador, revisa el contrato, las plantillas y el translation map,
exporta el flujo y mira las entradas y los tipos de las variables del paso que la llama. No cambies nada.
```

| Pregunta | Operación |
| --- | --- |
| ¿Qué acción es? | `getIntegrationsActions`, filtrando por `name` |
| ¿Qué hay publicado? | `getIntegrationsAction` con `includeConfig` y `expand=contract` |
| ¿Qué hay en el borrador? | `getIntegrationsActionDraft`, con los mismos parámetros |
| ¿Es válido el borrador? | `getIntegrationsActionDraftValidation` |
| ¿Qué flujos la usan? | `getArchitectDependencytrackingConsumingresources`, con el `id` y `objectType` en `DATAACTION` |
| ¿Qué envía el paso? | `postFlowsExportJobs`, que guarda el flujo en YAML |

Todas se ejecutan sin plan porque ninguna cambia la org. Dos piden algo más que un permiso de lectura: la validación del
borrador, `integrations:action:edit`, y la exportación, `architect:jobExport:create`. Lo que recibes es una lista de diferencias con el campo donde
está cada una; por ejemplo, con datos inventados: «el borrador escapa `customerName` y la versión publicada no».

Límites que conviene conocer:

- Claude lee el diseño. No ve lo que marcó una persona en una llamada pasada, salvo que el flujo lo guardara.
- Probar por la API es `postIntegrationsActionTest`. Centrex lo trata como una escritura: necesita un plan y tu
  aprobación. Tiene sentido, porque la prueba llama al servicio real, y una acción que crea un ticket lo crea.
  El plan muestra la llamada y la acción actual, pero no los valores de entrada que va a enviar. Pide a Claude que te los
  escriba antes de aprobar.
- Una clave escrita a mano en una cabecera forma parte de la configuración, y Claude la leería. Guarda los secretos en
  las credenciales de la integración.

Para una sola acción y un solo flujo bastan la pestaña Test y el modo replay.
[Escrituras seguras](/es/centrex/safe-writes/) explica qué ocurre si después pides la corrección.

## Más información

- [Exportar flujos de Architect a YAML](/es/centrex/blog/export-architect-flow-yaml/)
- [Conectar Claude a Genesys Cloud: guía paso a paso](/es/centrex/claude/)
- [Escribir con seguridad: plan y después apply](/es/centrex/docs/writing-safely/)
- Genesys: [Data action fails in interaction flows](https://help.genesys.cloud/articles/data-action-fails-in-interaction-flows/)
- Genesys: [Test data actions for integrations](https://help.genesys.cloud/articles/test-data-actions-integrations/)
- Genesys: [Response configuration for data actions](https://help.genesys.cloud/135983/)

// ABOUTME: Words the Claude and GitHub Copilot guides share, in English and Spanish: creating the OAuth client,
// ABOUTME: the first prompts to try and the example write. Each guide adds its client-specific steps.
import type { Lang } from "./i18n.ts";

export const guideWords = {
  en: {
    oauthNeed:
      "A Genesys Cloud org, and a user there with the OAuth > Client > Add permission to create an OAuth client. To give that client a role, you must hold the role yourself.",
    oauthStep: {
      title: "Create an OAuth client in your org",
      body: [
        "In Genesys Cloud, open Menu > IT and Integrations > OAuth and click Add client. Give it a name, choose Client Credentials under Grant Types, and click Next.",
        "Assign it roles. Centrex can do only what those roles allow, so give it only the roles the work needs: for a first try, roles that can view what you want to read.",
        "Save, and keep the client ID and the client secret. You also need the region domain of your org, such as mypurecloud.ie.",
      ],
    },
    promptsHeading: "First prompts to try",
    promptsLead: "Ask in your own words, in English or Spanish. These only read:",
    prompts: [
      ["Which org and region am I connected to?", "status shows the org, the region, the token and any pending plans."],
      ["List the queues in my org and how many members each one has.", "search finds the operations, describe shows their parameters, execute reads."],
      ["Which operation lists the members of a queue, and what permissions does it need?", "search and describe answer from the catalog, without calling your org."],
    ],
    writeHeading: "How a write looks",
    writeLead: "Ask for a change, for example:",
    writePrompt: "Rename the queue Support to Support Tier 1.",
    /** The step between plan and apply, the approval, is the client's own and each guide words it. */
    writePlan: (client: string) =>
      `${client} finds the operation and calls plan. plan writes nothing: it reads the queue and shows the name before and after, the permissions the operation needs, and a plan id.`,
    writeApply:
      "apply reads the queue again and refuses if it changed since the plan. If not, it writes, reads again to confirm, and logs the change with the state before and after.",
    writeMore: "How safe writes work: plan, approve, apply",
    readOnlyHeading: "Read-only sessions",
    moreHeading: "Read more",
  },
  es: {
    oauthNeed:
      "Una org de Genesys Cloud y, en ella, un usuario con el permiso OAuth > Client > Add para crear un cliente OAuth. Para dar un rol a ese cliente, tienes que tener ese rol tú también.",
    oauthStep: {
      title: "Crea un cliente OAuth en tu org",
      body: [
        "En Genesys Cloud, abre Menu > IT and Integrations > OAuth y haz clic en Add client. Ponle un nombre, elige Client Credentials en Grant Types y haz clic en Next.",
        "Asígnale roles. Centrex solo puede hacer lo que permiten esos roles, así que dale solo los que el trabajo necesita: para una primera prueba, roles que puedan ver lo que quieres leer.",
        "Guarda y apunta el client ID y el client secret. También necesitas el dominio de la región de tu org, como mypurecloud.ie.",
      ],
    },
    promptsHeading: "Primeras preguntas para probar",
    promptsLead: "Pregunta con tus palabras, en español o en inglés. Estas solo leen:",
    prompts: [
      ["¿A qué org y región estoy conectado?", "status muestra la org, la región, el token y los planes pendientes."],
      ["Lista las colas de mi org y cuántos miembros tiene cada una.", "search encuentra las operaciones, describe muestra sus parámetros, execute lee."],
      ["¿Qué operación lista los miembros de una cola y qué permisos necesita?", "search y describe responden desde el catálogo, sin llamar a tu org."],
    ],
    writeHeading: "Cómo se ve una escritura",
    writeLead: "Pide un cambio, por ejemplo:",
    writePrompt: "Cambia el nombre de la cola Soporte a Soporte Nivel 1.",
    writePlan: (client: string) =>
      `${client} encuentra la operación y llama a plan. plan no escribe nada: lee la cola y muestra el nombre antes y después, los permisos que necesita la operación y un id de plan.`,
    writeApply:
      "apply vuelve a leer la cola y se niega si cambió desde el plan. Si no, escribe, vuelve a leer para confirmar y registra el cambio con el estado antes y después.",
    writeMore: "Cómo funcionan las escrituras seguras: plan, aprobación y apply",
    readOnlyHeading: "Sesiones de solo lectura",
    moreHeading: "Más información",
  },
} satisfies Record<Lang, unknown>;

// ABOUTME: Structured data (JSON-LD) of the Centrex landing page and the questions it answers, per language:
// ABOUTME: what Centrex is, who made it and when, who publishes it and where to reach them.
import { centrexLanding } from "./centrex-pages.ts";
import { centrex, site } from "./config.ts";
import { type Lang, localized } from "./i18n.ts";

/** The questions the landing page answers, each with its answer. The page shows them and the JSON-LD repeats them. */
export const centrexFaq: Record<Lang, [question: string, answer: string][]> = {
  en: [
    [
      "What is Centrex?",
      "Centrex is an MCP server for Genesys Cloud. It lets Claude, GitHub Copilot and other AI assistants read your org and change it safely through the Platform API. It is one npm package that works as a command and as an MCP server.",
    ],
    [
      "Which AI assistants work with Centrex?",
      "Claude Code is supported. GitHub Copilot in VS Code and Devin are in testing. Centrex speaks stdio only, so clients that connect only to remote MCP servers over HTTP cannot use it.",
    ],
    [
      "Can an AI assistant change my org without my approval?",
      "Not unless you allow it. Reads run directly, but every write is first a plan that shows what would change and writes nothing. Only apply writes, and your assistant asks you before it runs apply, as long as you keep apply out of its allow-list. With CENTREX_READ_ONLY=1 every write is refused.",
    ],
    [
      "What do I need to install Centrex?",
      "Node.js 22 or later and an OAuth client of your Genesys Cloud org with the Client Credentials grant. The assistant can do only what the roles of that OAuth client allow.",
    ],
    [
      "Is Centrex free?",
      "Centrex is free to install and use. It has a proprietary licence and the source code is not public.",
    ],
    [
      "Is Centrex made by Genesys?",
      `No. Centrex is built by ${site.owner}, a Genesys Cloud consultant. It is not affiliated with, endorsed by or sponsored by Genesys.`,
    ],
  ],
  es: [
    [
      "¿Qué es Centrex?",
      "Centrex es un servidor MCP para Genesys Cloud. Permite a Claude, GitHub Copilot y otros asistentes de IA leer tu org y cambiarla con seguridad a través de la Platform API. Es un paquete de npm que funciona como comando y como servidor MCP.",
    ],
    [
      "¿Qué asistentes de IA funcionan con Centrex?",
      "Claude Code es compatible. GitHub Copilot en VS Code y Devin están en pruebas. Centrex solo habla stdio, así que los clientes que solo se conectan a servidores MCP remotos por HTTP no pueden usarlo.",
    ],
    [
      "¿Puede un asistente de IA cambiar mi org sin mi aprobación?",
      "No, salvo que tú lo permitas. Las lecturas se hacen directamente, pero cada escritura es primero un plan que muestra qué cambiaría y no escribe nada. Solo apply escribe, y tu asistente te pregunta antes de ejecutar apply, siempre que no pongas apply en su lista de permitidos. Con CENTREX_READ_ONLY=1 se rechaza toda escritura.",
    ],
    [
      "¿Qué necesito para instalar Centrex?",
      "Node.js 22 o posterior y un cliente OAuth de tu org de Genesys Cloud con el grant Client Credentials. El asistente solo puede hacer lo que permiten los roles de ese cliente OAuth.",
    ],
    [
      "¿Centrex es gratis?",
      "Centrex es gratis para instalar y usar. Tiene licencia propietaria y el código fuente no es público.",
    ],
    [
      "¿Centrex es de Genesys?",
      `No. Centrex lo desarrolla ${site.owner}, consultor de Genesys Cloud. No está afiliado, respaldado ni patrocinado por Genesys.`,
    ],
  ],
};

/** Facts the structured data states in the language of the page. */
const words = {
  en: { ownerRole: "Genesys Cloud consultant", requirements: "Node.js 22 or later" },
  es: { ownerRole: "Consultor de Genesys Cloud", requirements: "Node.js 22 o posterior" },
};

/** The JSON-LD of the landing page in a language: the publisher, the author, the software and the questions. */
export function centrexStructuredData(lang: Lang) {
  const home = `${site.origin}/`;
  const page = new URL(localized("/centrex/", lang), site.origin).href;
  const organization = { "@id": `${home}#organization` };
  const person = { "@type": "Person", "@id": `${home}#owner`, name: site.owner };
  const profiles = [site.github, site.linkedin];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        ...organization,
        name: "goateddev",
        url: home,
        founder: { "@id": person["@id"] },
        sameAs: profiles,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          url: centrex.issues,
          availableLanguage: ["en", "es"],
        },
      },
      { ...person, url: home, jobTitle: words[lang].ownerRole, sameAs: profiles },
      {
        "@type": "SoftwareApplication",
        "@id": `${page}#software`,
        name: "Centrex",
        description: centrexLanding[lang].description,
        url: page,
        image: `${site.origin}/centrex-og.png`,
        inLanguage: lang,
        applicationCategory: "DeveloperApplication",
        softwareRequirements: words[lang].requirements,
        downloadUrl: centrex.npm,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        author: person,
        publisher: organization,
        datePublished: centrex.released,
        dateModified: centrex.landingUpdated,
        sameAs: [centrex.npm, centrex.docsRepo],
      },
      {
        "@type": "FAQPage",
        "@id": `${page}#faq`,
        inLanguage: lang,
        mainEntity: centrexFaq[lang].map(([question, answer]) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ] as Record<string, unknown>[],
  };
}

// ABOUTME: Structured data (JSON-LD) of every kind of page, per language, and the questions the Centrex pages
// ABOUTME: answer: what Centrex is, who wrote each page and when, who publishes it and where to reach them.
import { blogPath } from "./blog-links.ts";
import { centrexLanding, centrexPageDates, centrexPagePath, centrexPages } from "./centrex-pages.ts";
import { centrex, site } from "./config.ts";
import { docPath } from "./docs-links.ts";
import { type Lang, localized } from "./i18n.ts";

type Faq = [question: string, answer: string][];

/** A Centrex page built around one search query that also answers questions. */
export type FaqPageSlug = "mcp-server" | "claude" | "github-copilot" | "compare";

/** The questions the landing page answers, each with its answer. The page shows them and the JSON-LD repeats them. */
export const centrexFaq: Record<Lang, Faq> = {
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
      "Does Centrex work with ChatGPT?",
      "No. ChatGPT is not among the clients Centrex works with today. Centrex's MCP server runs on your own machine and speaks stdio only. Claude Code is supported; GitHub Copilot in VS Code and Devin are in testing.",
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
      "¿Centrex funciona con ChatGPT?",
      "No. ChatGPT no está entre los clientes con los que Centrex funciona hoy. El servidor MCP de Centrex corre en tu propio equipo y solo habla stdio. Claude Code es compatible; GitHub Copilot en VS Code y Devin están en pruebas.",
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

/** The questions each search page answers. The page shows them and its JSON-LD repeats them. */
export const centrexPageFaq: Record<FaqPageSlug, Record<Lang, Faq>> = {
  compare: {
    en: [
      [
        "Which MCP servers exist for Genesys Cloud?",
        "In December 2026 there are at least five: Centrex, the Genesys Cloud MCP Server by MakingChatbots, genesys-mcp by Ryan Shatzkamer, and the hosted connectors of Elaichi and Nexatron. Two run on your own machine, one on your own Cloudflare account, and two are hosted services.",
      ],
      [
        "Which Genesys Cloud MCP server works with ChatGPT?",
        "genesys-mcp, Elaichi and Nexatron say they work with ChatGPT: the three are reached over HTTP. Centrex does not work with ChatGPT; it runs on your own machine and speaks stdio only.",
      ],
      [
        "Which Genesys Cloud MCP server can change an org?",
        "Centrex, genesys-mcp and Elaichi have tools that write. Nexatron says it only reads, and the ten tools MakingChatbots lists all read. In Centrex every write, a delete included, is a plan you see and approve before it runs.",
      ],
    ],
    es: [
      [
        "¿Qué servidores MCP existen para Genesys Cloud?",
        "En diciembre de 2026 hay al menos cinco: Centrex, el Genesys Cloud MCP Server de MakingChatbots, genesys-mcp de Ryan Shatzkamer y los conectores alojados de Elaichi y Nexatron. Dos corren en tu propio equipo, uno en tu propia cuenta de Cloudflare y dos son servicios alojados.",
      ],
      [
        "¿Qué servidor MCP para Genesys Cloud funciona con ChatGPT?",
        "genesys-mcp, Elaichi y Nexatron dicen que funcionan con ChatGPT: a los tres se llega por HTTP. Centrex no funciona con ChatGPT; corre en tu propio equipo y solo habla stdio.",
      ],
      [
        "¿Qué servidor MCP para Genesys Cloud puede cambiar una org?",
        "Centrex, genesys-mcp y Elaichi tienen herramientas que escriben. Nexatron dice que solo lee, y las diez herramientas que lista MakingChatbots leen. En Centrex cada escritura, incluido un borrado, es un plan que ves y apruebas antes de que se ejecute.",
      ],
    ],
  },
  "mcp-server": {
    en: [
      [
        "Is there an MCP server for Genesys Cloud?",
        "Yes. Centrex is an MCP server for Genesys Cloud. It gives an AI assistant the whole Platform API through six actions: search, describe, execute, plan, apply and status.",
      ],
      [
        "Is Centrex a Genesys Cloud connector for Claude and GitHub Copilot?",
        "Centrex is an MCP server, the kind of program some assistants call a connector or an integration. It runs on your own machine and the assistant talks to it over stdio; it is not a remote connector you add from a web page. Claude Code is supported; GitHub Copilot in VS Code and Devin are in testing.",
      ],
      [
        "How much of the Genesys Cloud API does Centrex cover?",
        "The whole Platform API. The catalog behind the six actions has 3,301 operations, plus recipes for tasks that take several steps.",
      ],
      [
        "Does Centrex work with ChatGPT?",
        "No. ChatGPT is not among the clients Centrex works with today. Centrex's MCP server runs on your own machine and speaks stdio only. Claude Code is supported; GitHub Copilot in VS Code and Devin are in testing.",
      ],
      [
        "Does Centrex work with Microsoft 365 Copilot or Copilot Studio?",
        "No. Those clients connect only to remote MCP servers over HTTP, and Centrex's MCP server speaks stdio only.",
      ],
      [
        "Can the assistant write to my Genesys Cloud org?",
        "Only through a plan you approve. Reads run directly; every write is first a plan that shows what would change and writes nothing. Only apply writes, after you approve it in your assistant, and the assistant can do only what the roles of your OAuth client allow.",
      ],
    ],
    es: [
      [
        "¿Hay un servidor MCP para Genesys Cloud?",
        "Sí. Centrex es un servidor MCP para Genesys Cloud. Da a un asistente de IA toda la Platform API con seis acciones: search, describe, execute, plan, apply y status.",
      ],
      [
        "¿Centrex es un conector de Genesys Cloud para Claude y GitHub Copilot?",
        "Centrex es un servidor MCP, el tipo de programa que algunos asistentes llaman conector o integración. Corre en tu propio equipo y el asistente habla con él por stdio; no es un conector remoto que se añade desde una página web. Claude Code es compatible; GitHub Copilot en VS Code y Devin están en pruebas.",
      ],
      [
        "¿Cuánto de la API de Genesys Cloud cubre Centrex?",
        "Toda la Platform API. El catálogo que hay detrás de las seis acciones tiene 3.301 operaciones, más recetas para tareas de varios pasos.",
      ],
      [
        "¿Centrex funciona con ChatGPT?",
        "No. ChatGPT no está entre los clientes con los que Centrex funciona hoy. El servidor MCP de Centrex corre en tu propio equipo y solo habla stdio. Claude Code es compatible; GitHub Copilot en VS Code y Devin están en pruebas.",
      ],
      [
        "¿Centrex funciona con Microsoft 365 Copilot o Copilot Studio?",
        "No. Esos clientes solo se conectan a servidores MCP remotos por HTTP, y el servidor MCP de Centrex solo habla stdio.",
      ],
      [
        "¿Puede el asistente escribir en mi org de Genesys Cloud?",
        "Solo con un plan que apruebas. Las lecturas se hacen directamente; cada escritura es primero un plan que muestra qué cambiaría y no escribe nada. Solo apply escribe, después de que lo apruebes en tu asistente, y el asistente solo puede hacer lo que permiten los roles de tu cliente OAuth.",
      ],
    ],
  },
  claude: {
    en: [
      [
        "Can Claude work with Genesys Cloud?",
        "Yes. With Centrex, an MCP server for Genesys Cloud, Claude Code reads your org through the Platform API and prepares every change as a plan you approve first.",
      ],
      [
        "How do I connect Claude Code to Genesys Cloud?",
        "Create an OAuth client with the Client Credentials grant in your org, install Centrex with npm install -g centrex-genesys-cloud-mcp-server, and add it to Claude Code with claude mcp add. Then run /mcp in Claude Code: centrex should be listed as connected.",
      ],
      [
        "Can Claude change my Genesys Cloud org on its own?",
        "Not unless you allow it. Claude Code asks for your permission before it calls apply, the only tool that writes. Keep apply out of the allow-list, or set CENTREX_READ_ONLY=1 so that every write is refused.",
      ],
      [
        "What can Claude do in my org?",
        "Only what the roles of the OAuth client allow. Give that client only the roles the work needs: for a first try, roles that can view what you want to read.",
      ],
    ],
    es: [
      [
        "¿Puede Claude trabajar con Genesys Cloud?",
        "Sí. Con Centrex, un servidor MCP para Genesys Cloud, Claude Code lee tu org a través de la Platform API y prepara cada cambio como un plan que apruebas antes.",
      ],
      [
        "¿Cómo conecto Claude Code a Genesys Cloud?",
        "Crea un cliente OAuth con el grant Client Credentials en tu org, instala Centrex con npm install -g centrex-genesys-cloud-mcp-server y añádelo a Claude Code con claude mcp add. Luego ejecuta /mcp en Claude Code: centrex debe aparecer como conectado.",
      ],
      [
        "¿Puede Claude cambiar mi org de Genesys Cloud por su cuenta?",
        "No, salvo que tú lo permitas. Claude Code te pide permiso antes de llamar a apply, la única herramienta que escribe. No pongas apply en la lista de permitidos, o usa CENTREX_READ_ONLY=1 para que se rechace toda escritura.",
      ],
      [
        "¿Qué puede hacer Claude en mi org?",
        "Solo lo que permiten los roles del cliente OAuth. Dale a ese cliente solo los roles que el trabajo necesita: para una primera prueba, roles que puedan ver lo que quieres leer.",
      ],
    ],
  },
  "github-copilot": {
    en: [
      [
        "Can GitHub Copilot work with Genesys Cloud?",
        "Yes, in testing. With Centrex, an MCP server for Genesys Cloud, GitHub Copilot Chat in VS Code, in Agent mode, reads your org through the Platform API. The setup follows the documentation of VS Code and GitHub Copilot but has not yet been tested against a real Copilot.",
      ],
      [
        "How do I add Centrex to GitHub Copilot in VS Code?",
        "Install Centrex with npm install -g centrex-genesys-cloud-mcp-server and create the file .vscode/mcp.json in your project. It holds no credentials: VS Code asks for the region, the client ID and the client secret the first time the server starts and keeps them in its secret storage.",
      ],
      [
        "Does Copilot Business or Copilot Enterprise need anything else?",
        "Yes. An admin of your GitHub organization or enterprise must turn on the MCP servers in Copilot policy. Until then Copilot uses no MCP server.",
      ],
      [
        "Can Copilot change my Genesys Cloud org on its own?",
        "Not unless you allow it. VS Code asks before each MCP tool call, so it asks before apply, the only tool that writes. Approve every apply one call at a time, and never through the setting that approves every tool.",
      ],
      [
        "Does Centrex work with Microsoft 365 Copilot or the Copilot coding agent?",
        "Microsoft 365 Copilot and Copilot Studio cannot use it: they connect only to remote MCP servers over HTTP, and Centrex speaks stdio only. The Copilot coding agent on GitHub, which has no person to answer its prompts, must get Centrex only with CENTREX_READ_ONLY=1.",
      ],
    ],
    es: [
      [
        "¿Puede GitHub Copilot trabajar con Genesys Cloud?",
        "Sí, en pruebas. Con Centrex, un servidor MCP para Genesys Cloud, GitHub Copilot Chat en VS Code, en modo Agent, lee tu org a través de la Platform API. La configuración sigue la documentación de VS Code y GitHub Copilot, pero aún no se ha probado con un Copilot real.",
      ],
      [
        "¿Cómo añado Centrex a GitHub Copilot en VS Code?",
        "Instala Centrex con npm install -g centrex-genesys-cloud-mcp-server y crea el archivo .vscode/mcp.json en tu proyecto. No contiene credenciales: VS Code pide la región, el client ID y el client secret la primera vez que arranca el servidor y los guarda en su almacén de secretos.",
      ],
      [
        "¿Copilot Business o Copilot Enterprise necesitan algo más?",
        "Sí. Un administrador de tu organización o empresa de GitHub debe activar los servidores MCP en la política de Copilot. Hasta entonces Copilot no usa ningún servidor MCP.",
      ],
      [
        "¿Puede Copilot cambiar mi org de Genesys Cloud por su cuenta?",
        "No, salvo que tú lo permitas. VS Code pregunta antes de cada llamada a una herramienta MCP, así que pregunta antes de apply, la única herramienta que escribe. Aprueba cada apply llamada a llamada, y nunca con el ajuste que aprueba todas las herramientas.",
      ],
      [
        "¿Centrex funciona con Microsoft 365 Copilot o con el agente de código de Copilot?",
        "Microsoft 365 Copilot y Copilot Studio no pueden usarlo: solo se conectan a servidores MCP remotos por HTTP, y Centrex solo habla stdio. El agente de código de Copilot en GitHub, que no tiene una persona que responda sus avisos, solo debe recibir Centrex con CENTREX_READ_ONLY=1.",
      ],
    ],
  },
};

/** Facts the structured data states in the language of the page. */
const words = {
  en: { ownerRole: "Genesys Cloud consultant", requirements: "Node.js 22 or later" },
  es: { ownerRole: "Consultor de Genesys Cloud", requirements: "Node.js 22 o posterior" },
};

const home = `${site.origin}/`;
const organization = { "@id": `${home}#organization` };
const person = { "@type": "Person", "@id": `${home}#owner`, name: site.owner };

/** The publisher and the author: the two nodes every Centrex page states the same way. */
function publisherNodes(lang: Lang): Record<string, unknown>[] {
  const profiles = [site.github, site.linkedin];
  return [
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
  ];
}

function faqNode(page: string, lang: Lang, faq: Faq): Record<string, unknown> {
  return {
    "@type": "FAQPage",
    "@id": `${page}#faq`,
    inLanguage: lang,
    mainEntity: faq.map(([question, answer]) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

const landingUrl = (lang: Lang) => new URL(localized("/centrex/", lang), site.origin).href;

/** The JSON-LD of the landing page in a language: the publisher, the author, the software and the questions. */
export function centrexStructuredData(lang: Lang) {
  const page = landingUrl(lang);
  return graph(
    ...publisherNodes(lang),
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
    faqNode(page, lang, centrexFaq[lang]),
  );
}

type ArticleFacts = {
  type: "TechArticle" | "BlogPosting";
  lang: Lang;
  /** The address of the page, in its language. */
  path: string;
  headline: string;
  description: string;
  published: string;
  updated: string;
  /** The pages above this one, from the Centrex landing page down, as name and address. */
  trail: [name: string, path: string][];
};

const absolute = (path: string) => new URL(path, site.origin).href;

/** An article about Centrex and the breadcrumb that places it under the landing page. */
function articleNodes(facts: ArticleFacts): Record<string, unknown>[] {
  const landing = landingUrl(facts.lang);
  const page = absolute(facts.path);
  const trail = [...facts.trail, [facts.headline, facts.path] as const];
  return [
    {
      "@type": facts.type,
      "@id": `${page}#article`,
      headline: facts.headline,
      description: facts.description,
      url: page,
      image: `${site.origin}/centrex-og.png`,
      inLanguage: facts.lang,
      about: { "@type": "SoftwareApplication", "@id": `${landing}#software`, name: "Centrex", url: landing },
      author: person,
      publisher: organization,
      datePublished: facts.published,
      dateModified: facts.updated,
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${page}#breadcrumb`,
      itemListElement: trail.map(([name, path], index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        item: absolute(path),
      })),
    },
  ];
}

const graph = (...nodes: Record<string, unknown>[]) => ({ "@context": "https://schema.org", "@graph": nodes });
const landingCrumb = (lang: Lang): [string, string] => ["Centrex", localized("/centrex/", lang)];
const day = (date: Date) => date.toISOString().slice(0, 10);

/** The JSON-LD of a search page in a language: an article about Centrex, where it sits, and its questions
 *  when the page answers some. */
export function centrexPageStructuredData(slug: keyof typeof centrexPages, lang: Lang) {
  const path = centrexPagePath(slug, lang);
  const { title, description } = centrexPages[slug][lang];
  const faq = slug in centrexPageFaq ? [faqNode(absolute(path), lang, centrexPageFaq[slug as FaqPageSlug][lang])] : [];
  return graph(
    ...publisherNodes(lang),
    ...articleNodes({
      type: "TechArticle",
      lang,
      path,
      headline: title,
      description,
      ...centrexPageDates[slug],
      trail: [landingCrumb(lang)],
    }),
    ...faq,
  );
}

const docsName = { en: "Documentation", es: "Documentación" };

/** The JSON-LD of a documentation page: an article about Centrex under the documentation home. */
export function docStructuredData(slug: string, lang: Lang, page: { title: string; description: string }) {
  const docsHome: [string, string] = [docsName[lang], docPath("index", lang)];
  return graph(
    ...publisherNodes(lang),
    ...articleNodes({
      type: "TechArticle",
      lang,
      path: docPath(slug, lang),
      headline: page.title,
      description: page.description,
      ...centrex.docsDates,
      trail: slug === "index" ? [landingCrumb(lang)] : [landingCrumb(lang), docsHome],
    }),
  );
}

/** The JSON-LD of an article of the blog, published on its day and last changed then or on its `updated` day. */
export function postStructuredData(
  slug: string,
  lang: Lang,
  post: { title: string; description: string; date: Date; updated?: Date },
) {
  return graph(
    ...publisherNodes(lang),
    ...articleNodes({
      type: "BlogPosting",
      lang,
      path: blogPath(slug, lang),
      headline: post.title,
      description: post.description,
      published: day(post.date),
      updated: day(post.updated ?? post.date),
      trail: [landingCrumb(lang), ["Blog", blogPath("index", lang)]],
    }),
  );
}

/** The JSON-LD of the list of articles: a blog, dated by the first and the last day among its articles. */
export function blogIndexStructuredData(lang: Lang, blog: { title: string; description: string; dates: Date[] }) {
  const days = blog.dates.map(day).sort();
  const dated = days.length > 0 ? { datePublished: days[0], dateModified: days[days.length - 1] } : {};
  const page = absolute(blogPath("index", lang));
  return graph(...publisherNodes(lang), {
    "@type": "Blog",
    "@id": `${page}#blog`,
    name: blog.title,
    description: blog.description,
    url: page,
    inLanguage: lang,
    author: person,
    publisher: organization,
    ...dated,
  });
}

/** The JSON-LD of the portfolio home: the site, its owner and the name it publishes under. */
export function homeStructuredData(lang: Lang, description: string) {
  const page = absolute(localized("/", lang));
  return graph(...publisherNodes(lang), {
    "@type": "WebSite",
    "@id": `${home}#website`,
    name: "goateddev",
    description,
    url: page,
    inLanguage: lang,
    author: person,
    publisher: organization,
  });
}

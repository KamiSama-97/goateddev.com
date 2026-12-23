// ABOUTME: Facts about the site and Centrex that several pages share: addresses, the owner, the video, the
// ABOUTME: install commands and client config snippets. Change the demo video here once it is published.

export const site = {
  origin: "https://goateddev.com",
  owner: "Alexis Bermúdez",
  github: "https://github.com/KamiSama-97",
  linkedin: "https://www.linkedin.com/in/alexis-bermudez/",
  /** Google Analytics 4 measurement ID ("G-XXXXXXXXXX"). Empty turns Analytics and the cookie banner off. */
  analyticsId: "G-4K8GZG2DQ3" as string,
};

/** The public docs repository: source of the documentation pages and the issue tracker. */
const docsRepo = "https://github.com/KamiSama-97/centrex-genesys-cloud-mcp-server";

export const centrex = {
  npm: "https://www.npmjs.com/package/centrex-genesys-cloud-mcp-server",
  docsRepo,
  /** Day of the first release, 0.1.0, from the changelog. */
  released: "2026-12-04",
  /** Day the documentation pages went out and day one of them last changed what it says. */
  docsDates: { published: "2026-12-06", updated: "2026-12-23" },
  /** Day the landing page last changed what it says. Set it again with every change to its content. */
  landingUpdated: "2026-12-23",
  issues: `${docsRepo}/issues`,
  youtubeChannel: "https://www.youtube.com/@AnotherNPC-j8t",
  /** YouTube id of the demo video (the part after `v=`). Null shows a link to the channel instead. */
  demoVideoId: "RPSzSMO5p0I" as string | null,
};

/** The `claude mcp add` command that connects Centrex to Claude Code, with extra `-e` variables first. */
function claudeMcpAdd(...extraEnv: string[]): string {
  const env = [
    ...extraEnv,
    "GENESYSCLOUD_REGION=mypurecloud.ie",
    "GENESYSCLOUD_OAUTHCLIENT_ID=<client id>",
    "GENESYSCLOUD_OAUTHCLIENT_SECRET=<client secret>",
  ];
  return ["claude mcp add centrex", ...env.map((pair) => `  -e ${pair}`), "  -- centrex mcp"].join(" \\\n");
}

/** Install Centrex, then connect it to Claude Code: the two commands every install section shows. */
export const centrexCommands = {
  install: "npm install -g centrex-genesys-cloud-mcp-server",
  connect: claudeMcpAdd(),
  /** The connect command for a session that should only read: plan and apply refuse every write. */
  connectReadOnly: claudeMcpAdd("CENTREX_READ_ONLY=1"),
};

/** Claude Code permissions that allow every Centrex tool but apply, which keeps its prompt. From the public docs. */
export const claudeCodeAllowList = `{
  "permissions": {
    "allow": [
      "mcp__centrex__search",
      "mcp__centrex__describe",
      "mcp__centrex__execute",
      "mcp__centrex__plan",
      "mcp__centrex__status"
    ],
    "ask": ["mcp__centrex__apply"]
  }
}`;

/** The .vscode/mcp.json of the public GitHub Copilot guide: VS Code asks for the region and the client once. */
export const vscodeMcpJson = `{
  "inputs": [
    { "type": "promptString", "id": "genesyscloud-region", "description": "Region domain of the org" },
    { "type": "promptString", "id": "genesyscloud-oauthclient-id", "description": "OAuth client ID" },
    {
      "type": "promptString",
      "id": "genesyscloud-oauthclient-secret",
      "description": "OAuth client secret",
      "password": true
    }
  ],
  "servers": {
    "centrex": {
      "type": "stdio",
      "command": "centrex",
      "args": ["mcp"],
      "env": {
        "GENESYSCLOUD_REGION": "\${input:genesyscloud-region}",
        "GENESYSCLOUD_OAUTHCLIENT_ID": "\${input:genesyscloud-oauthclient-id}",
        "GENESYSCLOUD_OAUTHCLIENT_SECRET": "\${input:genesyscloud-oauthclient-secret}"
      }
    }
  }
}`;

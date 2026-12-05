// ABOUTME: Facts about the site and Centrex that several pages share: addresses, the owner, the video,
// ABOUTME: the install commands. Change the demo video here once it is published.

export const site = {
  origin: "https://goateddev.com",
  owner: "Alexis Bermúdez",
  github: "https://github.com/KamiSama-97",
};

const docsRepo = "https://github.com/KamiSama-97/centrex-docs";
const docsFiles = `${docsRepo}/blob/main/docs`;
const writingSafely = `${docsFiles}/writing-safely.md`;

export const centrex = {
  npm: "https://www.npmjs.com/package/centrex",
  docs: docsRepo,
  writingSafely,
  neverAllowListApply: `${writingSafely}#never-allow-list-apply`,
  claudeCodeGuide: `${docsFiles}/claude-code.md`,
  copilotGuide: `${docsFiles}/github-copilot.md`,
  devinGuide: `${docsFiles}/devin.md`,
  issues: `${docsRepo}/issues`,
  youtubeChannel: "https://www.youtube.com/@AnotherNPC-j8t",
  /** YouTube id of the demo video (the part after `v=`). Null shows a link to the channel instead. */
  demoVideoId: "RPSzSMO5p0I" as string | null,
};

/** Install Centrex, then connect it to Claude Code: the two commands every install section shows. */
export const centrexCommands = {
  install: "npm install -g centrex",
  connect: `claude mcp add centrex \\
  -e GENESYSCLOUD_REGION=mypurecloud.ie \\
  -e GENESYSCLOUD_OAUTHCLIENT_ID=<client id> \\
  -e GENESYSCLOUD_OAUTHCLIENT_SECRET=<client secret> \\
  -- centrex mcp`,
};

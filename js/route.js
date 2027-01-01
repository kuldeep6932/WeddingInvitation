const INVITE_SLUGS = ["kuldeep", "pragati"];

function pathSegments() {
  return window.location.pathname
    .replace(/\/index\.html$/i, "")
    .replace(/\/404\.html$/i, "")
    .split("/")
    .filter(Boolean);
}

function getInviteSlug() {
  const segments = pathSegments().map((part) => part.toLowerCase());
  const fromPath = [...segments].reverse().find((part) => INVITE_SLUGS.includes(part));
  if (fromPath) return fromPath;

  const fromQuery = String(new URLSearchParams(window.location.search).get("invite") || "").toLowerCase();
  return INVITE_SLUGS.includes(fromQuery) ? fromQuery : "";
}

function siteRootUrl() {
  const url = new URL(window.location.href);
  let path = url.pathname.replace(/\/index\.html$/i, "/").replace(/\/404\.html$/i, "/");
  if (!path.endsWith("/")) path += "/";
  path = path.replace(/\/(kuldeep|pragati)\/$/i, "/");
  url.pathname = path;
  url.search = "";
  url.hash = "";
  return url.href;
}

function inviteDataUrl(slug = getInviteSlug()) {
  return resolveAssetPath(`data/${slug}.json`);
}

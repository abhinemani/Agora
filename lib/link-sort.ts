// Sorts a document link by what it would take to keep a copy. Used by the list of links and by the downloader. No network.

export type LinkSort = "file" | "page" | "person" | "leave";
export const SORT_NAMES: Record<LinkSort, string> = {
  file: "A document file to download",
  page: "A web page to keep a copy of",
  person: "A person has to save it: the site limits automated reading, needs a sign-in or shows a person check",
  leave: "Not a purchasing document: a home page, a news story or a video",
};

/** Sites that bar programs, or named kinds of program, from the documents. Checked by hand or reported by the research; nothing is asked of them. */
const BARRED = [
  "library.municode.com", "codelibrary.amlegal.com", "municipal.codes", "ecode360.com", "txshare.org", "oklegislature.gov", "pacodeandbulletin.gov", "eagenda.collincountytx.gov", "codes.ohio.gov",
  "meetings.boardbook.org", "pol.tasb.org", "omniapartners.com", "tips-usa.com", "gsaadvantage.gov", "comptroller.texas.gov", "cor.net", "leginfo.legislature.ca.gov", "leg.state.fl.us", "akleg.gov",
  "legislature.mi.gov", "nysenate.gov", "law.justia.com", "codes.findlaw.com", "casetext.com", "advance.lexis.com", "docs.google.com", "sharepoint.com", "go.boarddocs.com", "cms3.revize.com",
];
export const isBarred = (host: string) => BARRED.some((b) => host === b || host.endsWith(`.${b}`));

/** What the research said about a site that turned it away. A site whose rules nobody checked isn't one: the downloader checks them. */
const TURNED_AWAY = /\bbar(s|red)\b|disallow|refus|cod(e|ing) (host|site)|claudebot|(human|bot|browser|person) check|blocks|closed to|closes|turned the reader|log-?in|sign-in|membership|not opened by machine|do not (open|read)|ai-input=no|access denied/i;
const UNCHECKED = /rules were not checked|limits automated reading in places/i;
const NEWS = /(^|\.)(citizenportal\.ai|youtube\.com|youtu\.be|yourvalley\.net|dallasnews\.com|star-telegram\.com|communityimpact\.com|patch\.com|facebook\.com|linkedin\.com|wikipedia\.org|prnewswire\.com|businesswire\.com)$/;

const FILE = /\.(pdf|docx?|xlsx?|pptx?|csv)$/i;
const SERVED = /DocumentCenter\/View|showpublisheddocument|showdocument|getContentAsset|resource-manager\/view|AgendaCenter\/ViewFile|\/media\/\d+\/download|View\.ashx|\/api\/assets\/|DownloadPDF|RenderPDF/i;

export function sortLink(link: string, reason: string): LinkSort {
  let u: URL;
  try { u = new URL(link); } catch { return "person"; }
  const host = u.hostname.toLowerCase().replace(/^www\./, "");
  if (NEWS.test(host) || (/\/videos?\//.test(u.pathname) && !/\.pdf$/i.test(u.pathname))) return "leave";
  if (isBarred(host) || (TURNED_AWAY.test(reason) && !UNCHECKED.test(reason))) return "person";
  let path = u.pathname;
  try { path = decodeURIComponent(path); } catch { /* Compare it as it is. */ }
  if (FILE.test(path) || /\.pdf\b/i.test(u.search) || SERVED.test(link)) return "file";
  if (path === "/" && !u.search) return "leave";
  return "page";
}

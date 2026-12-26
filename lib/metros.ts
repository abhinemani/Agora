// The metro areas Agora is reading local rules in, and the governments in each, from the directory. A person starts from
// their metro, then their agency: one Agora hasn't read still gets federal and state law, and is marked as not read. A
// government moves to the read list by itself once its rules are in lib/local-rules.ts. Server only, for the directory.

import { govSlug } from "./buy-routes";
import { directoryRows } from "./directory";
import { heldPolicy, LOCAL_POLICIES, type LocalPolicy } from "./local-rules";
import type { EntityType } from "./types";

export interface Metro {
  id: string;
  name: string;
  state: string;
  /** What lib/local-rules.ts calls it. */
  policy: LocalPolicy["metro"];
  /** The metropolitan statistical area's counties, as OMB delineates it (Bulletin 23-01, July 2023). */
  counties: string[];
  /** Cities in it whose county the directory doesn't give. */
  also: string[];
  /** Its parts in other states, for an area that crosses a state line. `state` above is the main city's. */
  more?: Area[];
}
export interface Area {
  state: string;
  counties: string[];
  also: string[];
}
/** Every state's part of a metro, the main city's first. */
export const areasOf = (m: Metro): Area[] => [{ state: m.state, counties: m.counties, also: m.also }, ...(m.more ?? [])];
export const inStates = (m: Metro) => areasOf(m).map((a) => a.state);

const list = (s: string) => s.split(" ");
/** One spelling for a county: the directory writes St. Johns, St Johns and Saint Johns, and "St. Charles Parish". */
const spelled = (s: string) => s.toLowerCase().replace(/[^a-z ]/g, "").replace(/\bsaint\b/g, "st").replace(/^county of /, "").replace(/ (county|parish)\b.*$/, "").trim();
const same = (a: string, b: string) => spelled(a) === spelled(b);
export const METROS: Metro[] = [
  { id: "dallas-fort-worth", name: "Dallas–Fort Worth", state: "TX", policy: "Dallas", counties: ["Collin", "Dallas", "Denton", "Ellis", "Hunt", "Johnson", "Kaufman", "Parker", "Rockwall", "Tarrant", "Wise"], also: [] },
  { id: "denver", name: "Denver", state: "CO", policy: "Denver", counties: ["Adams", "Arapahoe", "Broomfield", "Clear Creek", "Denver", "Douglas", "Elbert", "Gilpin", "Jefferson", "Park"], also: list("denver aurora lakewood thornton arvada westminster castle-rock broomfield commerce-city parker littleton northglenn wheat-ridge black-hawk westminster-public-schools") },
  { id: "phoenix", name: "Phoenix", state: "AZ", policy: "Phoenix", counties: ["Maricopa", "Pinal"], also: list("phoenix mesa gilbert scottsdale peoria tempe buckeye avondale queen-creek maricopa casa-grande apache-junction el-mirage florence coolidge eloy paradise-valley tolleson wickenburg cave-creek") },
  { id: "houston", name: "Houston", state: "TX", policy: "Houston", counties: ["Austin", "Brazoria", "Chambers", "Fort Bend", "Galveston", "Harris", "Liberty", "Montgomery", "San Jacinto", "Waller"], also: list("cleveland-isd") },
  { id: "los-angeles", name: "Los Angeles", state: "CA", policy: "Los Angeles", counties: ["Los Angeles", "Orange"], also: list("los-angeles long-beach anaheim irvine santa-clarita glendale palmdale orange pasadena west-covina burbank inglewood norwalk south-gate lakewood baldwin-park san-clemente gardena monterey-park fountain-valley cypress brea la-mirada culver-city monrovia bell-gardens san-dimas beverly-hills los-angeles-usd norwalk-la-mirada-usd") },
  { id: "chicago", name: "Chicago", state: "IL", policy: "Chicago", counties: ["Cook", "DeKalb", "DuPage", "Grundy", "Kane", "Kendall", "Lake", "McHenry", "Will"], also: list("aurora naperville waukegan evanston arlington-heights palatine skokie des-plaines mt-prospect berwyn tinley-park wheaton hoffman-estates downers-grove glenview buffalo-grove crystal-lake streamwood wheeling hanover-park addison calumet-city northbrook glendale-heights elk-grove highland-park gurnee niles wilmette vernon-hills south-elgin morton-grove westmont melrose-park rolling-meadows maywood roselle villa-park geneva dolton libertyville lake-zurich lake-forest brookfield homewood shorewood country-club-hills warrenville chicago-ridge forest-park western-springs la-grange-park plano palos-heights bensenville-elementary-school-district-2 berwyn-north-school-district-98 community-high-school-district-117 downers-grove-grade-school-district-58 forest-park-school-district-91 gavin-school-district-37 harvey-public-schools-district-152 lombard-school-district-44 oak-grove-school-district-68 community-consolidated-school-district-64 winnetka-public-schools-district-36") },
  { id: "atlanta", name: "Atlanta", state: "GA", policy: "Atlanta", counties: ["Barrow", "Bartow", "Butts", "Carroll", "Cherokee", "Clayton", "Cobb", "Coweta", "Dawson", "DeKalb", "Douglas", "Fayette", "Forsyth", "Fulton", "Gwinnett", "Haralson", "Heard", "Henry", "Jasper", "Lumpkin", "Meriwether", "Morgan", "Newton", "Paulding", "Pickens", "Pike", "Rockdale", "Spalding", "Walton"], also: list("atlanta roswell marietta brookhaven newnan peachtree-city woodstock east-point kennesaw stockbridge duluth griffin norcross lilburn") },
  { id: "miami", name: "Miami", state: "FL", policy: "Miami", counties: ["Broward", "Miami-Dade", "Palm Beach"], also: list("miami hialeah ft-lauderdale hollywood miramar west-palm-beach miami-gardens davie boca-raton deerfield-beach homestead doral miami-beach coconut-creek coral-gables north-miami-beach greenacres aventura cooper-city sunny-isles-beach miami-springs north-palm-beach south-miami lantana") },
  { id: "austin", name: "Austin", policy: "Austin", state: "TX", counties: ["Bastrop", "Caldwell", "Hays", "Travis", "Williamson"], also: [] },
  { id: "san-antonio", name: "San Antonio", policy: "San Antonio", state: "TX", counties: ["Atascosa", "Bandera", "Bexar", "Comal", "Guadalupe", "Kendall", "Medina", "Wilson"], also: [] },
  { id: "new-york", name: "New York", policy: "New York", state: "NY", counties: ["Bronx", "Kings", "Nassau", "New York", "Putnam", "Queens", "Richmond", "Rockland", "Suffolk", "Westchester"], also: list("yonkers smithtown white-plains long-beach port-chester glen-cove scarsdale babylon-incorporated dobbs-ferry rye-brook briarcliff-manor elmsford north-salem south-floral-park briarcliff-manor-union-free-school-district"), more: [{ state: "NJ", counties: ["Bergen", "Essex", "Hudson", "Hunterdon", "Middlesex", "Monmouth", "Morris", "Ocean", "Passaic", "Somerset", "Sussex", "Union"], also: list("newark jersey-city paterson elizabeth toms-river-township clifton brick-township bayonne east-orange old-bridge-township middletown-township union-city union-township hoboken perth-amboy plainfield howell-township west-new-york east-brunswick-township west-orange-township sayreville hackensack manchester-township linden berkeley-township teaneck-township montclair-township kearny ft-lee belleville-township fair-lawn orange-township garfield long-branch livingston-township westfield rahway nutley-township englewood lacey-township mt-olive-township bernards-township neptune-township rockaway-township randolph-township wall-township ridgewood maplewood-township carteret mahwah-township scotch-plains-township south-plainfield west-milford-township cranford-township montville-township montgomery-township roxbury-township summit roselle millburn-township secaucus lyndhurst-township elmwood-park jefferson-township hazlet-township palisades-park sparta-township hawthorne dover denville-township wyckoff-township warren-township readington-township pequannock-township branchburg-township metuchen tenafly little-falls-township hanover-township ramsey toms-river-regional-schools saddle-brook-township berkeley-heights-township somerville roselle-park new-providence eatontown woodland-park clinton-township bound-brook glen-rock river-edge wallington ringwood westwood wanaque franklin-lakes east-hanover-township pompton-lakes wantage-township totowa lincoln-park south-amboy river-vale-township waldwick hillsdale maywood keansburg montvale park-ridge north-haledon closter hardyston-township newton dunellen oradell byram-township butler fanwood bloomingdale emerson mountainside keyport midland-park allendale north-caldwell roseland old-tappan lebanon-township woodcliff-lake fair-haven mendham-township tewksbury-township norwood belmar union-beach andover-township englewood-cliffs frankford-township mendham point-pleasant-beach brielle spring-lake-heights ho-ho-kus shrewsbury riverdale netcong high-bridge saddle-river fredon-township monmouth-beach moonachie peapack-and-gladstone seaside-heights lafayette-township sussex alpine boonton-town-board-of-education sea-bright surf-city woodland-park-board-of-education beach-haven andover-borough allenhurst-borough") }] },
  { id: "washington-dc", name: "Washington, DC", policy: "Washington DC", state: "DC", counties: ["Washington DC"], also: list("washington-dc"), more: [{ state: "MD", counties: ["Charles", "Frederick", "Montgomery", "Prince Georges"], also: list("rockville college-park takoma-park") }, { state: "VA", counties: ["Arlington", "Clarke", "Culpeper", "Fairfax", "Fauquier", "Loudoun", "Prince William", "Rappahannock", "Spotsylvania", "Stafford", "Warren", "Alexandria City", "Fairfax City", "Falls Church City", "Fredericksburg City", "Manassas City", "Manassas Park City"], also: list("fairfax-county-public-schools alexandria prince-william-county-public-schools leesburg manassas arlington-public-schools fairfax herndon spotsylvania-county-public-schools manassas-park vienna alexandria-city-public-schools falls-church warrenton purcellville manassas-city-public-schools rappahannock-county-public-schools") }, { state: "WV", counties: ["Jefferson"], also: [] }] },
  { id: "philadelphia", name: "Philadelphia", policy: "Philadelphia", state: "PA", counties: ["Bucks", "Chester", "Delaware", "Montgomery", "Philadelphia", "Philadelphia City"], also: list("philadelphia ridley-township lower-providence-township limerick-township nether-providence-township lower-gwynedd-township downingtown"), more: [{ state: "NJ", counties: ["Burlington", "Camden", "Gloucester", "Salem"], also: list("cherry-hill-township camden mt-laurel-township monroe-gloucester-county-township medford-township burlington-township glassboro maple-shade-township harrison-township pennsville-township haddonfield bellmawr pine-hill westampton-township mansfield-burlington-township carneys-point-township runnemede north-hanover-township berlin palmyra stratford barrington tabernacle-township hainesport-township medford-lakes pilesgrove-township merchantville oaklyn woodstown riverton wenonah oldmans-township newfield bellmawr-board-of-education") }, { state: "DE", counties: ["New Castle"], also: [] }, { state: "MD", counties: ["Cecil"], also: list("perryville") }] },
  { id: "boston", name: "Boston", policy: "Boston", state: "MA", counties: ["Essex", "Middlesex", "Norfolk", "Plymouth", "Suffolk"], also: list("boston cambridge lowell quincy newton lawrence somerville framingham haverhill waltham brookline weymouth medford methuen salem woburn marlborough chelsea natick chelmsford andover lexington franklin north-andover tewksbury norwood stoughton danvers marshfield middleborough acton hingham winchester wareham marblehead hudson scituate sharon concord rockland amesbury westwood duxbury holliston east-bridgewater kingston wayland lynnfield lawrence-public-schools lakeville norfolk weston carver norwell hanson plainville millis stow cohasset hamilton shirley groveland manchester-by-sea wenham nahant plymouth"), more: [{ state: "NH", counties: ["Rockingham", "Strafford"], also: list("derry dover salem windham") }] },
  { id: "san-francisco", name: "San Francisco", policy: "San Francisco", state: "CA", counties: ["Alameda", "Contra Costa", "Marin", "San Francisco", "San Mateo"], also: list("oakland fremont hayward concord berkeley richmond san-mateo daly-city san-leandro san-ramon livermore alameda pleasanton walnut-creek dublin brentwood south-san-francisco san-rafael san-bruno martinez foster-city belmont orinda moraga mill-valley hillsborough sausalito brisbane") },
  { id: "detroit", name: "Detroit", policy: "Detroit", state: "MI", counties: ["Lapeer", "Livingston", "Macomb", "Oakland", "St Clair", "Wayne"], also: list("warren sterling-heights dearborn charter-township-of-canton livonia troy charter-township-of-waterford novi taylor roseville charter-township-of-northville oak-park charter-township-of-washington madison-heights charter-township-of-plymouth birmingham dearborn-public-schools ferndale fraser flat-rock wayne-westland-community-schools birmingham-public-schools northville-public-schools river-rouge novi-community-school-district huntington-woods lathrup-village berkley-school-district romeo gibraltar-school-district ferndale-public-school brockway-township") },
  { id: "seattle", name: "Seattle", policy: "Seattle", state: "WA", counties: ["King", "Pierce", "Snohomish"], also: list("seattle tacoma bellevue kent everett renton kirkland auburn redmond marysville shoreline bothell edmonds puyallup lynnwood seatac mercer-island kenmore arlington tukwila bethel-school-district mukilteo monroe enumclaw gig-harbor sumner dupont franklin-pierce-school-district normandy-park buckley granite-falls enumclaw-school-district carbonado") },
  { id: "minneapolis-st-paul", name: "Minneapolis–St. Paul", policy: "Minneapolis-St. Paul", state: "MN", counties: ["Anoka", "Carver", "Chisago", "Dakota", "Hennepin", "Isanti", "Le Sueur", "Mille Lacs", "Ramsey", "Scott", "Sherburne", "Washington", "Wright"], also: list("minneapolis st-paul bloomington brooklyn-park woodbury plymouth lakeville maple-grove eagan burnsville coon-rapids eden-prairie apple-valley edina minnetonka shakopee cottage-grove maplewood richfield inver-grove-heights roseville andover savage brooklyn-center fridley rosemount chaska elk-river shoreview chanhassen farmington white-bear-lake new-brighton columbia-heights crystal golden-valley hopkins stillwater ham-lake rogers lake-elmo robbinsdale waconia north-st-paul east-bethel victoria dayton little-canada oak-grove mound albertville new-prague mahtomedi belle-plaine spring-lake-park jordan linwood becker elko-new-market lindstrom falcon-heights rockford watertown nowthen wayzata scandia montrose bayport mayer cokato clearwater long-lake onamia"), more: [{ state: "WI", counties: ["Pierce", "St Croix"], also: [] }] },
  { id: "tampa", name: "Tampa Bay", policy: "Tampa", state: "FL", counties: ["Hernando", "Hillsborough", "Pasco", "Pinellas"], also: list("st-petersburg clearwater dunedin tarpon-springs oldsmar gulfport indian-rocks-beach") },
  { id: "charlotte", name: "Charlotte", policy: "Charlotte", state: "NC", counties: ["Anson", "Cabarrus", "Gaston", "Iredell", "Lincoln", "Mecklenburg", "Rowan", "Union"], also: list("charlotte concord gastonia kannapolis mooresville monroe salisbury cornelius statesville belmont wadesboro mt-pleasant bessemer-city"), more: [{ state: "SC", counties: ["Chester", "Lancaster", "York"], also: list("mcconnells") }] },
  { id: "baltimore", name: "Baltimore", policy: "Baltimore", state: "MD", counties: ["Anne Arundel", "Baltimore", "Baltimore City", "Carroll", "Harford", "Howard", "Queen Annes"], also: list("manchester") },
  { id: "st-louis", name: "St. Louis", policy: "St. Louis", state: "MO", counties: ["Franklin", "Jefferson", "Lincoln", "St Charles", "St Louis", "St Louis City", "Warren"], also: list("o-fallon wentzville university-city kirkwood maryland-heights overland washington festus clayton ellisville des-peres ladue brentwood glendale normandy fenton frontenac"), more: [{ state: "IL", counties: ["Bond", "Calhoun", "Clinton", "Jersey", "Macoupin", "Madison", "Monroe", "St Clair"], also: [] }] },
  { id: "orlando", name: "Orlando", policy: "Orlando", state: "FL", counties: ["Lake", "Orange", "Osceola", "Seminole"], also: list("orlando kissimmee leesburg eustis maitland longwood") },
  { id: "san-diego", name: "San Diego", policy: "San Diego", state: "CA", counties: ["San Diego"], also: list("san-diego chula-vista escondido carlsbad vista san-marcos encinitas la-mesa poway san-diego-usd imperial-beach coronado ramona-usd") },
  { id: "riverside-san-bernardino", name: "Riverside–San Bernardino", policy: "Riverside-San Bernardino", state: "CA", counties: ["Riverside", "San Bernardino"], also: list("riverside fontana moreno-valley ontario rancho-cucamonga corona victorville menifee murrieta rialto hemet apple-valley colton cathedral-city palm-springs banning temecula-valley-usd hemet-usd blythe indian-wells") },
  { id: "sacramento", name: "Sacramento", policy: "Sacramento", state: "CA", counties: ["El Dorado", "Placer", "Sacramento", "Yolo"], also: list("sacramento roseville rocklin davis woodland lincoln west-sacramento south-lake-tahoe auburn") },
  { id: "san-jose", name: "San Jose", policy: "San Jose", state: "CA", counties: ["San Benito", "Santa Clara"], also: list("santa-clara mountain-view milpitas los-gatos milpitas-usd campbell-union-school-district sunnyvale-school-district") },
  { id: "portland", name: "Portland", policy: "Portland", state: "OR", counties: ["Clackamas", "Columbia", "Multnomah", "Washington", "Yamhill"], also: list("portland gresham hillsboro beaverton lake-oswego oregon-city beaverton-school-district mcminnville newberg forest-grove west-linn milwaukie sherwood"), more: [{ state: "WA", counties: ["Clark", "Skamania"], also: list("camas battle-ground washougal la-center-school-district stevenson") }] },
  { id: "las-vegas", name: "Las Vegas", policy: "Las Vegas", state: "NV", counties: ["Clark"], also: list("las-vegas henderson north-las-vegas mesquite") },
  { id: "nashville", name: "Nashville", policy: "Nashville", state: "TN", counties: ["Cannon", "Cheatham", "Davidson", "Dickson", "Hickman", "Macon", "Maury", "Robertson", "Rutherford", "Smith", "Sumner", "Trousdale", "Williamson", "Wilson"], also: list("murfreesboro franklin smyrna gallatin rutherford-county-board-of-education lebanon brentwood wilson-county-board-of-education springfield white-house portland ashland-city eagleville") },
  { id: "indianapolis", name: "Indianapolis", policy: "Indianapolis", state: "IN", counties: ["Boone", "Brown", "Hamilton", "Hancock", "Hendricks", "Johnson", "Madison", "Marion", "Morgan", "Shelby", "Tipton"], also: list("fishers noblesville lawrence brownsburg zionsville washington-township-morgan-county jackson-township-hamilton-county community-school-corporation-of-southern-hancock-county") },
  { id: "columbus", name: "Columbus", policy: "Columbus", state: "OH", counties: ["Delaware", "Fairfield", "Franklin", "Hocking", "Licking", "Madison", "Morrow", "Perry", "Pickaway", "Union"], also: list("dublin grove-city lancaster circleville millersport") },
  { id: "cleveland", name: "Cleveland", policy: "Cleveland", state: "OH", counties: ["Ashtabula", "Cuyahoga", "Geauga", "Lake", "Lorain", "Medina"], also: list("lakewood bay-village bedford-heights brunswick-city-school-district") },
  { id: "cincinnati", name: "Cincinnati", policy: "Cincinnati", state: "OH", counties: ["Brown", "Butler", "Clermont", "Hamilton", "Warren"], also: list("miami-township-clermont-county blue-ash"), more: [{ state: "KY", counties: ["Boone", "Bracken", "Campbell", "Gallatin", "Grant", "Kenton", "Pendleton"], also: list("erlanger newport") }, { state: "IN", counties: ["Dearborn", "Franklin", "Ohio"], also: [] }] },
  { id: "pittsburgh", name: "Pittsburgh", policy: "Pittsburgh", state: "PA", counties: ["Allegheny", "Armstrong", "Beaver", "Butler", "Fayette", "Lawrence", "Washington", "Westmoreland"], also: list("monroeville-municipality-of mckeesport north-strabane-township monessen-city-school-district") },
  { id: "kansas-city", name: "Kansas City", policy: "Kansas City", state: "MO", counties: ["Bates", "Caldwell", "Cass", "Clay", "Clinton", "Jackson", "Lafayette", "Platte", "Ray"], also: list("independence kearney cameron west-platte-r-ii-school-district wood-heights"), more: [{ state: "KS", counties: ["Johnson", "Leavenworth", "Linn", "Miami", "Wyandotte"], also: [] }] },
  { id: "milwaukee", name: "Milwaukee", policy: "Milwaukee", state: "WI", counties: ["Milwaukee", "Ozaukee", "Washington", "Waukesha"], also: list("milwaukee west-allis germantown hartford-union-high-school-district") },
  { id: "jacksonville", name: "Jacksonville", policy: "Jacksonville", state: "FL", counties: ["Baker", "Clay", "Duval", "Nassau", "St Johns"], also: list("fernandina-beach orange-park") },
  { id: "raleigh", name: "Raleigh", policy: "Raleigh", state: "NC", counties: ["Franklin", "Johnston", "Wake"], also: list("raleigh cary wake-forest holly-springs fuquay-varina morrisville clayton knightdale smithfield zebulon selma") },
  { id: "oklahoma-city", name: "Oklahoma City", policy: "Oklahoma City", state: "OK", counties: ["Canadian", "Cleveland", "Grady", "Lincoln", "Logan", "McClain", "Oklahoma"], also: list("oklahoma-city norman yukon moore-public-schools del-city bethany chickasha guthrie warr-acres minco") },
  { id: "virginia-beach-norfolk", name: "Virginia Beach–Norfolk", policy: "Virginia Beach-Norfolk", state: "VA", counties: ["Gloucester", "Isle of Wight", "James City", "Mathews", "Surry", "York", "Chesapeake City", "Hampton City", "Newport News City", "Norfolk City", "Poquoson City", "Portsmouth City", "Suffolk City", "Virginia Beach City", "Williamsburg City"], also: list("virginia-beach chesapeake norfolk newport-news hampton suffolk portsmouth williamsburg smithfield"), more: [{ state: "NC", counties: ["Camden", "Currituck", "Gates"], also: [] }] },
  { id: "providence", name: "Providence", policy: "Providence", state: "RI", counties: ["Bristol", "Kent", "Newport", "Providence", "Washington"], also: list("providence cranston pawtucket east-providence woonsocket cumberland north-providence west-warwick johnston smithfield bristol portsmouth east-greenwich narragansett north-smithfield little-compton"), more: [{ state: "MA", counties: ["Bristol"], also: list("new-bedford fall-river attleboro fairhaven seekonk bristol-plymouth-regional-technical-school freetown-lakeville-regional-school-district") }] },
  { id: "new-orleans", name: "New Orleans", policy: "New Orleans", state: "LA", counties: ["Jefferson", "Orleans", "Plaquemines", "St Bernard", "St Charles", "St James", "St John the Baptist"], also: list("orleans-parish-school-board") },
  { id: "buffalo", name: "Buffalo", policy: "Buffalo", state: "NY", counties: ["Erie", "Niagara"], also: list("buffalo amherst north-tonawanda royalton") },
  { id: "birmingham", name: "Birmingham", policy: "Birmingham", state: "AL", counties: ["Bibb", "Blount", "Chilton", "Jefferson", "Shelby", "St Clair", "Walker"], also: list("birmingham hoover vestavia-hills alabaster homewood trussville pelham bessemer mountain-brook birmingham-board-of-education chelsea jasper pell-city moody irondale leeds clanton montevallo odenville kimberly leeds-board-of-education ragland") },
  { id: "fresno", name: "Fresno", policy: "Fresno", state: "CA", counties: ["Fresno", "Madera"], also: list("fresno clovis madera reedley kerman") },
  { id: "grand-rapids", name: "Grand Rapids", policy: "Grand Rapids", state: "MI", counties: ["Barry", "Ionia", "Kent", "Montcalm", "Ottawa"], also: list("wyoming walker cannon-township holland west-ottawa-public-schools zeeland-public-schools cedar-springs-public-schools") },
  { id: "greenville", name: "Greenville", policy: "Greenville", state: "SC", counties: ["Anderson", "Greenville", "Laurens", "Pickens", "Spartanburg"], also: [] },
  { id: "hartford", name: "Hartford", policy: "Hartford", state: "CT", counties: ["Hartford", "Middlesex", "Tolland"], also: list("new-britain west-hartford manchester east-hartford middletown enfield glastonbury mansfield wethersfield simsbury suffield east-hampton coventry granby somers portland andover") },
  { id: "louisville", name: "Louisville", policy: "Louisville", state: "KY", counties: ["Bullitt", "Henry", "Jefferson", "Nelson", "Oldham", "Shelby", "Spencer"], also: [], more: [{ state: "IN", counties: ["Clark", "Floyd", "Harrison", "Washington"], also: list("jeffersonville") }] },
  { id: "memphis", name: "Memphis", policy: "Memphis", state: "TN", counties: ["Fayette", "Shelby", "Tipton"], also: list("germantown covington munford fayette-county-school-board"), more: [{ state: "MS", counties: ["Benton", "DeSoto", "Marshall", "Tate", "Tunica"], also: [] }, { state: "AR", counties: ["Crittenden"], also: list("marion") }] },
  { id: "omaha", name: "Omaha", policy: "Omaha", state: "NE", counties: ["Cass", "Douglas", "Sarpy", "Saunders", "Washington"], also: list("la-vista ceresco"), more: [{ state: "IA", counties: ["Harrison", "Mills", "Pottawattamie"], also: [] }] },
  { id: "richmond", name: "Richmond", policy: "Richmond", state: "VA", counties: ["Amelia", "Charles City", "Chesterfield", "Dinwiddie", "Goochland", "Hanover", "Henrico", "King and Queen", "King William", "New Kent", "Powhatan", "Prince George", "Sussex", "Colonial Heights City", "Hopewell City", "Petersburg City", "Richmond City"], also: list("richmond petersburg hopewell colonial-heights ashland new-kent-county-public-schools") },
  { id: "rochester", name: "Rochester", policy: "Rochester", state: "NY", counties: ["Livingston", "Monroe", "Ontario", "Orleans", "Wayne", "Yates"], also: list("rochester newark") },
  { id: "salt-lake-city", name: "Salt Lake City", policy: "Salt Lake City", state: "UT", counties: ["Salt Lake", "Tooele"], also: list("draper") },
  { id: "tucson", name: "Tucson", policy: "Tucson", state: "AZ", counties: ["Pima"], also: list("sahuarita") },
  { id: "tulsa", name: "Tulsa", policy: "Tulsa", state: "OK", counties: ["Creek", "Okmulgee", "Osage", "Pawnee", "Rogers", "Tulsa", "Wagoner"], also: list("owasso bixby jenks sapulpa claremore sand-springs coweta skiatook henryetta pawhuska kiefer mounds oilton") },
  { id: "abilene", name: "Abilene", policy: "Abilene", state: "TX", counties: ["Callahan", "Jones", "Taylor"], also: [] },
  { id: "amarillo", name: "Amarillo", policy: "Amarillo", state: "TX", counties: ["Armstrong", "Carson", "Oldham", "Potter", "Randall"], also: [] },
  { id: "beaumont-port-arthur", name: "Beaumont–Port Arthur", policy: "Beaumont-Port Arthur", state: "TX", counties: ["Hardin", "Jefferson", "Orange"], also: [] },
  { id: "brownsville-harlingen", name: "Brownsville–Harlingen", policy: "Brownsville-Harlingen", state: "TX", counties: ["Cameron"], also: [] },
  { id: "college-station-bryan", name: "College Station–Bryan", policy: "College Station-Bryan", state: "TX", counties: ["Brazos", "Burleson", "Robertson"], also: [] },
  { id: "corpus-christi", name: "Corpus Christi", policy: "Corpus Christi", state: "TX", counties: ["Nueces", "San Patricio"], also: [] },
  { id: "eagle-pass", name: "Eagle Pass", policy: "Eagle Pass", state: "TX", counties: ["Maverick"], also: [] },
  { id: "el-paso", name: "El Paso", policy: "El Paso", state: "TX", counties: ["El Paso", "Hudspeth"], also: [] },
  { id: "killeen-temple", name: "Killeen–Temple", policy: "Killeen-Temple", state: "TX", counties: ["Bell", "Coryell", "Lampasas"], also: [] },
  { id: "laredo", name: "Laredo", policy: "Laredo", state: "TX", counties: ["Webb"], also: [] },
  { id: "longview", name: "Longview", policy: "Longview", state: "TX", counties: ["Gregg", "Harrison", "Rusk", "Upshur"], also: [] },
  { id: "lubbock", name: "Lubbock", policy: "Lubbock", state: "TX", counties: ["Cochran", "Crosby", "Garza", "Hockley", "Lubbock", "Lynn"], also: [] },
  { id: "mcallen", name: "McAllen", policy: "McAllen", state: "TX", counties: ["Hidalgo"], also: [] },
  { id: "midland", name: "Midland", policy: "Midland", state: "TX", counties: ["Martin", "Midland"], also: [] },
  { id: "odessa", name: "Odessa", policy: "Odessa", state: "TX", counties: ["Ector"], also: [] },
  { id: "san-angelo", name: "San Angelo", policy: "San Angelo", state: "TX", counties: ["Irion", "Tom Green"], also: [] },
  { id: "sherman-denison", name: "Sherman–Denison", policy: "Sherman-Denison", state: "TX", counties: ["Grayson"], also: [] },
  { id: "texarkana", name: "Texarkana", policy: "Texarkana", state: "TX", counties: ["Bowie"], also: [], more: [{ state: "AR", counties: ["Little River", "Miller"], also: list("texarkana") }] },
  { id: "tyler", name: "Tyler", policy: "Tyler", state: "TX", counties: ["Smith"], also: [] },
  { id: "victoria", name: "Victoria", policy: "Victoria", state: "TX", counties: ["Goliad", "Victoria"], also: [] },
  { id: "waco", name: "Waco", policy: "Waco", state: "TX", counties: ["Bosque", "Falls", "McLennan"], also: [] },
  { id: "wichita-falls", name: "Wichita Falls", policy: "Wichita Falls", state: "TX", counties: ["Archer", "Clay", "Wichita"], also: [] },
];

export interface MetroAgency {
  id: string;
  name: string;
  state: string;
  entity: EntityType;
  /** People, or students for a school district. */
  size: number;
  read: boolean;
}

const KINDS: EntityType[] = ["county", "municipality", "school_district"];
const kept = new Map<string, MetroAgency[]>();

/** A metro's cities, counties and school districts, largest first. A record needs a Census id, which leaves out charter
 * schools and city departments the co-op rosters name. Water, transit and college districts are in it once they are read. */
export function agenciesIn(m: Metro): MetroAgency[] {
  const had = kept.get(m.id);
  if (had) return had;
  const out = areasOf(m)
    .flatMap((a) => inArea(m, a))
    .sort((a, b) => b.size - a.size || a.name.localeCompare(b.name));
  kept.set(m.id, out);
  return out;
}

function inArea(m: Metro, { state, counties, also }: Area): MetroAgency[] {
  const held = (name: string) => heldPolicy({ name, state });
  const rows = directoryRows(state);
  return rows
    .filter((r) => (KINDS.includes(r.entity_type) && r.ids?.census) || held(r.name))
    .filter((r) => {
      const home = held(r.name)?.metro;
      if (home === m.policy) return true;
      // One read already belongs to its own metro alone, even where its land crosses into the next one, as Odessa's does.
      if (home) return false;
      if (also.some((x) => r.id === `gov_${state.toLowerCase()}_${x}`)) return true;
      if (r.entity_type === "county") return counties.some((c) => /\b(county|parish)\b/i.test(r.name) && same(r.name, c));
      return (r.county ?? "").split("/").some((c) => counties.some((x) => same(x, c.trim())));
    })
    .map((r) => ({ id: r.id, name: r.name, state, entity: r.entity_type, size: r.population ?? r.enrollment ?? 0, read: Boolean(held(r.name)) }))
    // A read government the directory has no record of, such as a council of governments, is still in the list.
    .concat(readIn(m).filter((p) => p.state === state && !rows.some((r) => held(r.name) === p)).map((p) => ({ id: `${state.toLowerCase()}.${govSlug(p.agency)}`, name: p.agency, state, entity: p.entity, size: 0, read: true })))
    // Two records for one read government show once.
    .filter((r, i, all) => !r.read || all.findIndex((x) => x.read && held(x.name) === held(r.name)) === i);
}
export const readIn = (m: Metro) => LOCAL_POLICIES.filter((p) => p.metro === m.policy);
/** The metro a government is in. */
export const metroOf = (state: string, name: string): Metro | null => {
  const held = heldPolicy({ name, state });
  if (held?.metro) return METROS.find((m) => m.policy === held.metro) ?? null;
  return METROS.find((m) => inStates(m).includes(state) && agenciesIn(m).some((x) => x.state === state && x.name === name)) ?? null;
};

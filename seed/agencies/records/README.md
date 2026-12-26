# One record for each agency

Everything Agora holds about a government, organized around that government: the rules that reach it at each layer, what each amount needs, who approves, its co-ops, its contracts, its documents, and what hasn't been found. `npm run build:agencies` writes these files from the same functions the pages use, so nothing here is typed by hand. Run it after changing the rules, the co-ops or the contracts.

- **`agencies.csv`** has one line for every city, county, school district and researched special district in the 79 metro areas: its kind, its size, whether its own rules are read, how many are on file, and the co-ops that list it as a member. Start here.
- **`<metro>.json`** holds a full record for each agency somebody has looked at, whether or not its rules were found. `elsewhere.json` has those outside the metro areas.
- **`kinds.json`** gives the state and federal rules that reach each kind of government in each state, by key. A line in `agencies.csv` names its kind in `law`, and a full record lists only where it differs.
- **`rules.json`** has those state and federal rules once each, with their quotes and sources.

How to read a record:

- `local.status` is `read` (its own rules are on file), `checking` (passages were found and no person has accepted them), `not_found` (somebody looked, and `found` says what happened) or `not_looked`.
- Every local rule says how it was read: `checked` against the document, `once` by the research and not opened again, or seen only in an `excerpt`.
- `limits` is the answer once every layer is applied, with no federal grant and no co-op. An amount nobody has read says so.
- `coops` lists only what there is proof of. A co-op that isn't there hasn't been shown either way, and being listed isn't proof that a purchase was right.
- `documents` gives each link, and `saved_as` where a copy is kept in this repository.

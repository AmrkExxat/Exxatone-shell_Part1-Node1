# Clinical Site Profile

Local prototype for PM review. Branch `part1-node-2-bedlam-site-profile`. Schedule and Site Clearance remain in this shell. This pass is the Bedlam Hospital site profile.

## Review

| | |
|---|---|
| Dev command | `cd shell-app && npm run dev:profile` |
| Local login | http://localhost:5177/login |
| Shared review | https://part1-node-2-bedlam-site-profile.exxat-amreek.workers.dev/login |
| Site | `bedlam-hospital` |

Sign in as `snehal@exxat.com`, choose **As Site**, open **Bedlam-Hospital**, then **Site Configuration** → **Visit Site Profile**.

The public profile does not require a login: `/profile/bedlam-hospital/d/view`

Reset the prototype from the account menu: **Reset Database**.

## This pass

- Profile Details under Site Configuration, and the editable Site Profile for Bedlam Hospital.
- Sections include About us, Locations, Placement information, Staff, Opportunities, Achievements and honours, and Site resources.
- Overall public visibility, preview, and a shareable public link. Staff stays members-only until its public switch is turned on. Opportunities starts public.
- Build with Leo, and one Leo suggestion on each built-in card on the edit page.

## Not in this pass

- A git-connected Cloudflare project. The shared link updates only when this branch is deployed again.

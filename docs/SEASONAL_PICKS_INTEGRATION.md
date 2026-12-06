# Seasonal Picks integration

How Seasonal Picks Banner uses the Seasonal Picks plugin's **Editor's Choice** collection, and what each side must
provide. This answers the questions in Seasonal Picks' `docs/EDITORS_CHOICE_HANDOFF.md`.

## Answers to the handoff's questions

| Question | Answer |
|---|---|
| Read the collection by tag or ID, call the API, or both? | **Both, for different things.** The *titles* come from the collection, found by its tag. The *reasons* (badges) come from the API. The banner works without the API, just with no badges. |
| Does it want reasons/kinds for badges? | **Yes.** Please build `GET /SeasonalPicks/EditorsChoice` (contract below). |
| Hide the collection from admins too? | **Safe now.** The banner looks the collection up by tag with no user attached, so visibility and blocked tags don't affect it. Its settings page shows a status line rather than listing collections. |
| Anything else per title? | No. The banner reads logos, backdrops, year, runtime, genres and trailers from Jellyfin itself. |
| Point the banner at the collection automatically? | **Not needed.** Choosing "Seasonal Picks" as the banner's mode is all it takes. Seasonal Picks never needs to edit the banner's settings. |

## What the banner relies on (please keep stable)

1. **The tag `seasonal-picks-editors-choice`** on exactly one `BoxSet`. The banner takes the first `BoxSet` with that tag.
2. **The collection's linked children** are Movies and Series. The banner reads them with
   `collection.GetChildren(viewer, true)`, so each viewer only gets titles their parental rating and library access allow.
3. **Every title has a Backdrop image.** Titles without one are skipped.

### What the banner does with it

- Shows up to *N* titles (the banner's "number of items" setting), randomly chosen from the collection each time the
  home page loads.
- Honours its own "Show played items" and library filters, but **not** its minimum community/critic ratings
  (Seasonal Picks has its own).
- Always applies parental limits, as in every other mode: the viewer's own limit, or the banner's "Maximum parental
  rating". A viewer with a limit never sees **unrated** titles, so unrated picks only reach unrestricted accounts.
- Falls back to a random selection when the collection is missing, or when a viewer can see none of its titles (for
  example a child's account).

## The API the banner calls (to build in Seasonal Picks)

```
GET /SeasonalPicks/EditorsChoice          any signed-in user
```

```jsonc
{
  "collectionId": "…",                    // optional for the banner
  "name": "Editor's Choice",              // optional
  "generatedAt": "2026-11-29T04:00:00Z",  // optional
  "activeSeasons": ["Christmas"],         // used for the "Christmas pick" label
  "items": [
    {
      "id": "…",                          // item id; N format (no dashes) or D format both work
      "kind": "NewSeason",                // string: Seasonal | Unwatched | NewRelease | NewSeason | RecentlyAdded
      "reason": "New season: Season 3 (2026)"
    }
  ]
}
```

Only `items[].id`, `items[].kind`, `items[].reason` and `activeSeasons` are read. Extra fields are ignored.

- **`kind` must be the string name**, not the number used in `editors-choice.json`.
- Filtering items to what the caller may see is fine but not required. The banner only labels titles it is already
  showing.
- Respond quickly. The banner waits at most 1.5 seconds before showing without badges.
- Any error (404 when the feature is off, 401, 500) just means no badges.

### Labels the banner shows

| `kind` | Label |
|---|---|
| `NewSeason` | "New Season Added" |
| `RecentlyAdded` | "Recently added" |
| `NewRelease` | "New release" |
| `Seasonal` | "Christmas pick" (first of `activeSeasons`), or "Seasonal pick" |
| `Unwatched` | "Not watched yet" |
| anything else | no label |

The full `reason` is shown as a tooltip on the label.

Separately from Seasonal Picks, the banner labels any show "New Season Added" when its newest real season's first
episode was added to the library recently (30 days by default; shows with one season don't count). A label from
Seasonal Picks takes priority over that.

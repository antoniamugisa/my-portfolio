import { C, CaseHeading, CodeBlock, Figure, P, StatCallout, StepLanes } from '@/components/case-study/CaseStudyText';

function Shot({ src, alt }: { src: string; alt: string }) {
  return <img className="w-full" src={src} alt={alt} loading="lazy" width={1600} height={1000} />;
}

export default function AnidojoCaseStudy() {
  return (
    <>
      <CaseHeading id="what-i-built" level={2}>
        What I Built
      </CaseHeading>
      <P>
        AniDojo is Letterboxd for anime. You log what you watch, rate it in half stars, write a review, and add it to
        lists. Everything you log lands in a diary on your profile, and you can follow people to see what they've been
        watching and like or reply to their reviews.
      </P>
      <P>
        I first built it in late 2025, and by the end it didn't really work. Lists and votes only ever saved to the
        browser, the anime API it depended on wasn't answering when I tested it, and the build failed. So I rebuilt it: same look,
        same idea, a fraction of the code, and this time with tests that prove it works.
      </P>
      <Figure title="A show's page" caption="Banner, poster and synopsis come from AniList. The panel on the right is yours: watched, like, watchlist, a half-star rating, log or review, add to list." bare>
        <Shot src="/images/projects/anidojo/anime.webp" alt="AniDojo page for Frieren with the banner, poster, synopsis and a sign-in panel" />
      </Figure>

      <CaseHeading id="the-rebuild" level={2}>
        The Rebuild
      </CaseHeading>
      <P>
        Before touching anything I measured the old version, so &ldquo;better&rdquo; would mean something: lines of code,
        dependencies, type and lint errors, Lighthouse on three pages, and the database's security warnings.
      </P>
      <StatCallout label="Lines of code" before="12,003" after="1,748" note="Runtime dependencies went from 14 to 6." />
      <StatCallout label="Profile page, Lighthouse (mobile)" before="74 · 10.4 s" after="95 · 3.0 s" note="97 on the live site." />
      <StatCallout label="Supabase advisor findings" before="3 security, 27 performance" after="0" />
      <P>
        Most of the old code was pages fetching data in the browser and re-implementing the same cards and loaders. Now
        every page is a Server Component, and the only code that runs in your browser is the parts you touch: the star
        rating, the log dialog, likes and dragging lists into order. Every write is a <C>server action</C>, so no
        database code ships to the browser at all, and the forms work before JavaScript has loaded.
      </P>

      <CaseHeading id="the-stack" level={2}>
        The Stack
      </CaseHeading>
      <P>
        Next.js 16 with the App Router, React 19 and Tailwind 4, deployed on Vercel. Anime data comes from AniList.
        People and everything they do live in Supabase (Postgres plus auth). The server functions run in the same AWS
        region as the database, so a query costs a few milliseconds instead of a trip across the continent.
      </P>
      <Figure title="Two sources of data" caption="AniList answers what a show is. Supabase answers what you thought of it. A small anime table in Supabase links the two, so a diary or a list never has to call AniList.">
        <StepLanes
          lanes={[
            {
              label: 'Anime data',
              steps: [
                { title: 'AniList GraphQL', detail: 'One query per show, by MyAnimeList id' },
                { title: 'Next data cache', detail: '~4 ms when cached, ~300 ms when not', active: true },
              ],
            },
            {
              label: 'Your data',
              steps: [
                { title: 'Server actions', detail: 'Every write, checked on the server' },
                { title: 'Postgres + row level security', detail: 'Library, diary, likes, comments, follows, lists' },
              ],
            },
          ]}
        />
      </Figure>

      <CaseHeading id="picking-by-measuring" level={2}>
        Picking by Measuring
      </CaseHeading>
      <P>
        Whenever a choice could be settled with an experiment, I built the small versions and measured them instead of
        going with my gut. The scripts and numbers are in the repo under <C>docs/experiments.md</C>.
      </P>
      <CaseHeading id="anime-api" level={3}>
        Which anime API
      </CaseHeading>
      <P>
        The first version used Jikan, a free wrapper around MyAnimeList, and spent a whole class queueing requests to
        stay under its limit of three a second. When I tested it for the rebuild, 0 of 20 requests got through. AniList
        answered 10 out of 10, with a median of 344 ms, and returned everything a show page needs, recommendations
        included, in a single query. It also accepts MyAnimeList ids, so the URLs and the data people had already saved
        carried straight over.
      </P>
      <CaseHeading id="cache" level={3}>
        Where to cache it
      </CaseHeading>
      <P>
        I could have copied every show into a Supabase table. Measured, an uncached AniList lookup took 294 ms and a hit
        in Next's own data cache about 4 ms. A Supabase cache would have added a database round trip to every page,
        plus code to decide when rows go stale, so the cache lives in Next.
      </P>
      <CaseHeading id="server-or-client" level={3}>
        Server or browser
      </CaseHeading>
      <P>
        I built the show page both ways and ran Lighthouse three times on each. The server version was a little faster
        (2.72 s against 2.88 s to the largest image) and had no layout shift (0 against 0.043). The browser version
        can't even start loading the banner until its JavaScript has fetched the data. The server version also puts the
        title and synopsis in the HTML, so shared links preview properly.
      </P>

      <CaseHeading id="lists" level={2}>
        Lists You Can Reorder
      </CaseHeading>
      <P>
        Ranked lists are the most Letterboxd thing about it, and the old version couldn't store order at all. The obvious
        way is a number per item, but moving one item means renumbering everything between its old spot and its new one.
        I tested three ways on a 200-item list with 500 random moves:
      </P>
      <StatCallout label="Rows written per move" before="67.5" after="1" note="Whole numbers vs a fractional position. All three strategies ended in the same order." />
      <P>
        So each item has a <C>double precision</C> position, and a dragged item takes the midpoint of its new neighbours:
      </P>
      <CodeBlock label="ListEditor.tsx">{`
function positionFor(items: Item[], from: number, to: number) {
  const rest = items.filter((_, i) => i !== from);
  const before = rest[to - 1]?.position;
  const after = rest[to]?.position;
  if (before === undefined) return (after ?? 1) - 1;
  if (after === undefined) return before + 1;
  return (before + after) / 2;   // one row changes, nothing else moves
}
`}</CodeBlock>
      <Figure title="A ranked list" caption="Anyone can view a list. Only its owner gets the editor, where items drag into order and take a note each." bare>
        <Shot src="/images/projects/anidojo/list.webp" alt="A ranked AniDojo list titled Endings that stuck the landing, with four numbered posters" />
      </Figure>

      <CaseHeading id="reviews-and-diary" level={2}>
        A Review Is a Diary Entry
      </CaseHeading>
      <P>
        The old schema had separate tables for entries and reviews, each with its own rating, and nothing kept the two in sync.
        Letterboxd's model is simpler, so I copied it: every time you watch something it's a log with a date and a
        rating, and a log with text is a review. Likes and comments hang off the log, and your diary is just your logs by
        month. Which shows you've watched, liked or put on your watchlist sits in a separate library table, one row per
        show.
      </P>
      <Figure title="The diary" caption="Every log, grouped by month, with the rating and a link to the review when there is one." bare>
        <Shot src="/images/projects/anidojo/diary.webp" alt="A member's diary listing shows by month with half-star ratings" />
      </Figure>

      <CaseHeading id="security" level={2}>
        Who Can Change What
      </CaseHeading>
      <P>
        Everything is public to read, but you should only ever be able to change your own rows. Postgres enforces that
        with <C>row level security</C>, and I didn't want to just trust that I'd written the policies right. So the
        tests run the real migrations in PGlite, a copy of Postgres that runs inside Node, then sign in as two different
        people and try to edit, delete and forge each other's reviews, lists, likes and follows.
      </P>
      <P>
        To check the tests could actually fail, I broke the reviews policy on purpose. Three tests went red, because a
        stranger could now delete someone's review and take its likes and comments with it. I put the policy back. The
        same suite also runs the checks behind Supabase's security advisor, which is how I caught that my first draft had
        two overlapping policies on every table.
      </P>

      <CaseHeading id="proving-it-works" level={2}>
        Proving It Works
      </CaseHeading>
      <P>
        A Playwright test plays the whole thing in a real browser against the live site. It signs in, searches for
        Steins;Gate, rates it four and a half stars with the keyboard, writes a review, makes a list and checks the
        diary. Then it signs in as someone else, likes and replies to the review, and cleans up after itself.
      </P>
      <P>
        Writing it caught two bugs I'd never have spotted by clicking around. Reviews never showed up, because the logs
        table reaches profiles two ways (directly, and through likes), so the database refused the query as ambiguous and
        my code was quietly treating that error as &ldquo;no reviews yet&rdquo;. Every query now throws instead, so a
        broken query shows an error page rather than an empty one. The other was the star rating: holding the arrow key
        fired a save on every press, and the saves raced each other. Now it saves once the rating settles.
      </P>
      <Figure title="A review" caption="Likes and comments belong to the review. A comment can be deleted by whoever wrote it or by the review's author, and nobody else." bare>
        <Shot src="/images/projects/anidojo/review.webp" alt="A review of Fullmetal Alchemist: Brotherhood with five stars, likes and a comment" />
      </Figure>

      <CaseHeading id="looking-back" level={2}>
        Looking Back
      </CaseHeading>
      <P>
        The first version taught me what happens when you build on someone else's free API: their limits become your
        design. This time the bigger lesson was measuring before deciding. A few of my instincts were wrong. I'd have
        cached anime in the database, and I assumed client-side pages would feel faster.
      </P>
      <P>
        Next I want recommendations based on your own ratings and the people you follow, rather than on what's popular,
        and year-in-review stats built from the diary.
      </P>
    </>
  );
}

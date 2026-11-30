import { CaseHeading, Figure, P, StepLanes } from '@/components/case-study/CaseStudyText';

export default function DalGazetteCaseStudy() {
  return (
    <>
      <CaseHeading id="why" level={2}>
        Why I Built It
      </CaseHeading>
      <P>
        The Dal Gazette is Dalhousie's student newspaper, and the team does great work. But it lives on a website you have to remember to go
        to, while everyone's on their phone all day.
      </P>
      <P>
        So I'm building it an app. I honestly think we need more real journalism (and more reading) on campus, and the
        Gazette deserves a bigger reach into the student body.
      </P>

      <CaseHeading id="what-it-does" level={2}>
        What It Does
      </CaseHeading>
      <P>
        It opens on featured stories and a feed of the latest articles. You can filter by News, Arts &amp; Culture,
        Opinions and Sports, search by title or author, and pull down to refresh. Each article opens full screen, made for
        actually reading, not skimming.
      </P>
      <P>
        You can bookmark articles, see what you read recently, or have any article read aloud. Settings has alerts for new
        stories by topic, a morning reminder, a photo setting for saving data, and a way to email the editors or report an
        error in a story. Everything stays on your phone. It's in Dalhousie's black and gold, with light and dark themes
        that follow your phone's setting.
      </P>
      <Figure title="The app so far" caption="Browsing sections, reading an article, and the settings screen." bare>
        <video className="w-full bg-black" src="/videos/dal-gazette-demo.mp4" controls playsInline preload="metadata" />
      </Figure>

      <CaseHeading id="getting-the-articles" level={2}>
        Getting the Articles
      </CaseHeading>
      <P>
        My first version didn't find an API, so I wrote a small Express server that read the site's RSS feed, stripped the
        HTML and served the articles to the app. It worked, but only while my laptop was running it on the same Wi-Fi, which
        is no way to ship an app.
      </P>
      <P>
        Then I found that dalgazette.com runs on WordPress, which already has a public API. So I deleted the server. The
        app now asks the Gazette's site directly for the latest 30 posts, their photos and the list of sections, in three
        small requests.
      </P>
      <Figure title="From the Gazette's site to your phone" caption="The highlighted step is where most of the work went.">
        <StepLanes
          lanes={[
            {
              label: "Gazette's WordPress",
              steps: [
                { title: 'Latest posts', detail: 'With authors attached' },
                { title: 'Photos and sections', detail: 'One batch each' },
              ],
            },
            {
              label: 'In the app',
              steps: [
                { title: 'Clean the content', detail: 'HTML → readable paragraphs', active: true },
                { title: 'Sort into sections', detail: 'Using the Gazette’s own categories' },
                { title: 'Save on the phone', detail: 'For offline reading' },
              ],
            },
          ]}
        />
      </Figure>
      <P>
        WordPress gives you HTML, and an article full of stray tags, photo captions and <code>&amp;nbsp;</code> doesn't
        read well on a phone, or out loud. So the app strips the markup, decodes entities and rebuilds proper paragraphs.
        It also uses the first paragraph for the preview, because the Gazette often puts a pull quote in the excerpt.
      </P>

      <CaseHeading id="one-source-of-truth" level={3}>
        One Source of Truth
      </CaseHeading>
      <P>
        At first each screen loaded its own articles, so News, Sports and Culture could disagree about what was new.
        Moving everything into one shared context fixed that: the app fetches once, and each tab just filters what's
        already there.
      </P>

      <CaseHeading id="offline" level={3}>
        Reading Offline
      </CaseHeading>
      <P>
        Students read on the bus and in basement lecture halls, so the last articles loaded are saved on the phone. The
        app shows them right away on launch, works with no signal, says how old the saved copy is, and reloads when the
        connection comes back. Photos download in the background, within your data setting.
      </P>

      <CaseHeading id="listen" level={3}>
        Listen
      </CaseHeading>
      <P>
        Any article can be read aloud with the phone's own text-to-speech, one paragraph at a time, at 0.75× to 2×. The
        default voices can sound robotic, so the app picks the best English voice you have installed, skips the novelty
        ones, and lets you choose your own.
      </P>

      <CaseHeading id="where-its-at" level={2}>
        Where It's At
      </CaseHeading>
      <P>
        It's still in progress. With no server to host anymore, the next big step is getting it into the App Store and
        Google Play.
      </P>
      <P>
        After that I'd like real push notifications for breaking news (the alerts today only fire when the app loads new
        articles), games and trivia for the hidden Play tab, and a way for the Gazette team to feature stories themselves.
      </P>
    </>
  );
}

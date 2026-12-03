=== ToyBox ===
Contributors: toybox
Tags: interactive, video, education, html5, ai
Requires at least: 6.4
Tested up to: 7.1
Requires PHP: 8.1
Stable tag: 0.1.8
License: GPLv3 or later
License URI: https://www.gnu.org/licenses/gpl-3.0.html

Interactive toys (small sandboxed HTML widgets) on their own or on top of a video. Make them with AI, then drop them into any post or page.

== Description ==

A *toy* is a small interactive widget: drag, slide, build or predict your way to understanding one idea. ToyBox lets you:

* Make a **toy on its own**, or a **video with toys** that appear at set moments (and can pause the video until the viewer has played).
* Use a video from your **Media Library** (best), or a **YouTube, Vimeo or Panopto** link.
* Write toys in HTML, or have an AI write them: the editor's **Copy AI prompt** puts a detailed toy-making guide plus the toy's details on your clipboard, and **Download toy guide** gives you the guide as a Markdown file to attach to any AI chat. A **checker** explains anything in the code that won't work.
* Show toys anywhere with the **ToyBox block** or the `[toybox id="123"]` shortcode. They load when scrolled into view.
* Show a toy on **another site**, such as a Moodle page or label: copy the **embed code** from the Toy edit screen. It's sized for the toy's shape, so there's no scrolling. (Embedded toys don't report completion to Moodle.)
* Match your site: **Settings → ToyBox → Look and feel** reads your theme's colours and fonts (theme.json), or uses the Solent University or dark ToyBox looks.

= Safety =

Toys are code, so they never run in your page: each runs in a sandboxed iframe with no access to your site or its cookies, and a content policy blocks ordinary network access (a toy navigating its frame, or WebRTC in some browsers, can still reach out; see SECURITY.md in the ToyBox repository). Only administrators can create or edit toys.

== Installation ==

1. Upload the `toybox` folder (or the zip) via **Plugins → Add New → Upload Plugin**, then activate.
2. Go to **ToyBox → Add new toy**. Pick a type, start from an example or paste an AI-made toy, press **Preview**, then **Publish**.
3. Add the **ToyBox** block (or the shortcode shown on the toy) to a post or page.

== Licence and credit ==

ToyBox was created by Lee Davison and Southampton Solent University. It's free software under the GNU GPL v3 or later, with an attribution term: copies and modified versions must keep the credit "ToyBox, created by Lee Davison and Southampton Solent University" (see NOTICE.md and LICENSE in the plugin folder). The toy guide and example toys are also available under CC BY 4.0. Toys you make are yours.

== Changelog ==

= 0.1.8 =
* Embed on another site: the Toy edit screen gives an iframe embed code, sized for the toy's shape at the width you choose, for a Moodle page or label (or any site). The embedded page fits the toy to the frame, so there's no scrolling. Embedded toys don't report completion to Moodle.

= 0.1.7 =
* A Full screen button under each toy shown on its own.

= 0.1.6 =
* Fix: changes to a toy's Settings (JSON) weren't saved by Update. Empty settings are kept as {}.

= 0.1.5 =
* Licence and credit: GPL v3 or later with an attribution term (ToyBox, created by Lee Davison and Southampton Solent University); the toy guide and example toys are also CC BY 4.0. Clearer wording on what the toy sandbox does and doesn't block.

= 0.1.4 =
* Export toy / Import toy: move the same toy between WordPress, Moodle and the ToyBox PowerPoint add-in.

= 0.1.3 =
* Toys load from their own address with a content policy header; YouTube, Vimeo and Panopto are driven without loading their scripts.

= 0.1.2 =
* Volume slider. Panopto videos only load when first played (no muted autoplay), and a leftover volume of 0 is reset.

= 0.1.1 =
* Panopto videos play with sound; a mute/unmute button in the player controls.

= 0.1.0 =
* First release: toys and videos with toys, block and shortcode, shared ToyBox editor with AI prompt and guide, "match this site" theming, YouTube/Vimeo/Panopto support.

# Service guide design references

Use this list when revising a guide. The links open the Framer demos. The guides reuse the site's typography and assets. For UI revisions, use the [header actions](../concept-02/entry-navigation.css), [dock lens](../concept-02/dock-lens-tokens.css), [product-card gradient and shadow](../concept-02/product-card-tokens.css), and [site scrolling](../concept-02/site-scroll.mjs).

| Guide | Design rationale and demo references |
| --- | --- |
| [Business websites](modern-business-websites/index.html) | [Scroll Story Pro](https://cloudy-changes-274916.framer.app/) informs the pinned enquiry walkthrough and its stacked mobile layout. [Lucas Reed](https://lucasreed.framer.website/) informs the fixed portrait over a moving photo strip, the Tools & Stacks grid, and the related-service cards. The photo strip uses the five original licensed images, and the service cards use portfolio artwork. |
| [Interface design](ui-ux-design-before-development/index.html) | [Specline](https://specline-portfolio.framer.website/) informs the split editorial hero, counter-scrolling image wall and dark Playground gallery. The two galleries use the reference artwork, identified as design studies. [Elastic Compare](https://cloudy-beet-103045.framer.app/) informs the draggable comparison of two booking screens. |
| [AI assistants](ai-assistants-for-business/index.html) | [PromptDiff](https://pink-effect-728198.framer.app/) informs the hero's conversation playback and prompt builder. The hero uses Kai and the site's Connect switch. [TinyCrew](https://tinycrew.framer.website/) informs the companion cards and the three-stage walkthrough. [NODAL Agent](https://mighty-koala-083214.framer.app/) informs the execution inspector and explicit human approval. |
| [Dashboards](operational-dashboard-design/index.html) | [Arvio](https://arvio.framer.website/) informs the tilted dashboard hero, introduction, alternating feature rows, process cards, wide interface, benefits grid and comparison. [Plotwise](https://soulful-presentations-921230.framer.app/) informs the interactive queue shown with the interface section. |
| [Custom software](custom-software-for-business-workflows/index.html) | [Flowlink](https://flowlink.framer.website/) informs the gradient hero, horizontal ticker and feature mosaic. [Synced App](https://synced.framer.website/) informs the repair record and the stages that update it. |
| [Mobile apps](mobile-app-development-guide/index.html) | [Glow](https://glow.framer.media/) informs the first six sections, from the layered phone hero through platform choices, build stages and release checks. [Phone Flow](https://www.framer.com/marketplace/components/phone-flow/) informs the tap-through booking demo, including offline recovery. |
| [Interface motion](functional-interface-motion/index.html) | [Jane B](https://janeb.framer.website/) informs the animated opening, two-column project gallery and Why Me grid. The guide uses these sections to show what movement can communicate in an interface. [Lumo Page Morph](https://golden-methods-977554.framer.app/) informs the continuous price transition in the separate billing example. |
| [Workflow automation](workflow-automation-guide/index.html) | [Aoutive](https://aoutive.framer.website/) informs the first five sections, including its conveyor, ticker, workflow illustrations, reliability selector and use-case cards. [Workflow Replay](https://scary-deliberate-984328.framer.app/) informs the progress, playback and manual stage controls. |
| [Technical support](website-troubleshooting-guide/index.html) | [Zenvix](https://zenvix.framer.website/) informs the opening illustration, ticker and three-column evidence cards. [Errata Quickstart](https://sluicedocs.framer.website/docs/quickstart) informs the incident walkthrough and the evidence at each stage. |

The [mobile app service](../services/mobile-apps/index.html) adapts the first six sections of [Glow](https://glow.framer.media/) to explain app planning, platform choice and launch. It reconstructs the four banking screens as HTML with local template artwork, including the Visa card texture and marks and the editorial images in the Partners section. The article follows with a project brief and the related app guide. The original plan-return links still reopen the relevant request options.

The Glow views and the booking demo use the same CSS phone frame. Its body and display proportions are based on the [iPhone 18 Pro Max dimensional drawing](https://developer.apple.com/download/files/accessories/dimensional-drawings/iphone-18-pro-max.pdf). The booking transition follows Phone Flow's 340 ms slide and retains direct stage selection, keyboard navigation and a touch swipe.

[Expandable Stats Cards](https://expandablestatscards.framer.website/) informs the Related Guides rail on all nine guides. The first card opens by default and each card links to its localized guide through the site's Explore Store button treatment. The card titles describe the topic or a specific example. The rail keeps the reference's flex proportions, stacked mobile layout and disclosure timing.

## Revision checklist

- [ ] Open the current guide in both languages and identify the reader decision the section supports.
- [ ] Check the relevant demo on a wide and narrow screen. Record the particular state, layout or interaction being adapted.
- [ ] Use the guide's own content, imagery, shared type and controls. Keep the final action connected to that service.
- [ ] Check reading order, RTL, keyboard access, motion preferences and legibility in both themes.
- [ ] Generate the pages with `node guides/build.mjs`. Verify canonical URLs, language alternates, service links and sitemap entries before publishing.

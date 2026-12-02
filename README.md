# TechTalkPro publishing repository

This repository contains the published static site for [TechTalkPro](https://techtalkpro.net/). The default branch holds the built output served by GitHub Pages.

| Path | Purpose |
| --- | --- |
| [index.html](index.html) | Published home page. |
| [CNAME](CNAME) | Custom domain for GitHub Pages. |
| [.nojekyll](.nojekyll) | Serves the static files without a GitHub Pages Jekyll build. |
| [assets/](assets/) and [wp-content/](wp-content/) | Site assets and migrated WordPress media used by published pages. |
| [feed.xml](feed.xml) and [sitemap.xml](sitemap.xml) | Feed and sitemap from the site build. |

Make article and layout changes in the site source, preview the build, and publish the built output through the existing workflow. After publishing, check the home page, the URLs you changed, and their images and links on the custom domain.

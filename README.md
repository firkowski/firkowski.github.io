# firkowski.github.io

Max Firkowski’s single-page portfolio. Astro builds static HTML from Markdown, YAML and local media. The custom domain comes from [CNAME](CNAME).

## Everyday edits

Open [content](content/) in Obsidian. Edit the Markdown files for experience and projects. Edit the two YAML files in a text editor for the introduction, links and background. [Maintenance guide](MAINTENANCE.md) covers adding a project, changing photos and preparing a release.

## Preview locally

Use [Node.js 24 with npm](https://nodejs.org/en/download). From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Astro. Changes appear when you save. Run `npm ci` again after dependencies change. You can also edit the content files on GitHub without installing anything.

## Check the production build

```sh
npm run check
npm run build
npm run preview
```

The build writes to `dist/`. Use the preview server to test the site with its local fonts and simulations.

## GitHub Pages

[The workflow](.github/workflows/pages.yml) runs on pushes to main and can also be started from Actions. It checks the project, builds it, and publishes just `dist/`.

Before first publication, review the [media credits](MAINTENANCE.md#media-credits), select **GitHub Actions** under **Settings → Pages → Build and deployment**, and confirm that the custom domain matches CNAME. DNS and GitHub settings are separate from the build. See [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

# Maintaining the portfolio

## Where to edit

| Change | File |
| --- | --- |
| Name, statement, email, social links | [content/profile.yaml](content/profile.yaml) |
| AMZ, ETH and Real-World Robotics | [content/experience/](content/experience/) |
| Featured project and project rows | [content/projects/](content/projects/) |
| Skill categories and tools | [content/skills.yaml](content/skills.yaml) |
| Short entries in My journey, in display order | [content/appointments.yaml](content/appointments.yaml) |
| Photographs, project illustrations and video posters | [public/images/](public/images/) |
| Local simulations | [public/videos/](public/videos/) |
| Colours, font, indents, content width | [src/styles/theme.css](src/styles/theme.css) |
| Layout and phone breakpoint | [src/styles/layout.css](src/styles/layout.css) |

The content folder works as a separate Obsidian vault. If you already have the repository in a larger vault, just edit its Markdown notes there. Preserve the properties between the two lines of three dashes. Use plain Markdown links for the web. Use a text editor for YAML if your vault hides those files.

## Add a project

1. Copy [the project template](content/templates/project.md) to `content/projects/my-project.md`. Use a short, unique filename with lowercase letters and hyphens.
2. Replace the title, discipline, year and paragraphs. Lower order numbers come first. For instance, 25 places an entry between 20 and 30.
3. Optionally add the properties below, inside the existing front matter. Omit any unused fields.
4. Set `draft: false` to include the project. Check the result with `npm run dev`.

```yaml
github: https://github.com/firkowski/spacecraft-rendezvous-MPC
media: /videos/rendezvous.mp4
poster: /images/rendezvous.webp
alt: Comparison of the LQR and MPC trajectories during rendezvous
expanded: true
```

- **Start expanded** with `expanded: true`. Remove it from the spacecraft project if you only want the new row open.
- **Feature a project** with `featured: true`, a `context` label, and its Markdown body. HEXUMI also uses `viewer: hexumi` to load its walking visualization.
- **Use a still image** with `media: /images/filename.webp` and a description in `alt`. Omit the poster.
- **Use video** with a silent MP4 or WebM and an optional still poster. A muted video starts when its expanded row is visible, including with reduced motion. Click or tap the simulation to pause or resume it.
- **Hide an entry** with `draft: true`. Drafts are hidden only on the rendered page. Files pushed to a public repository are public, and everything in public/ ships with the site.

## Compact rows and other roles

Use `compact: true` on projects that need just a title, discipline and year. Edit `content/appointments.yaml` for Safran and the BSc. Use regular "-" dashes and "/" separators in visible text. The site adds the northeast arrow to external links in prose, project links and profile links, so leave it out of the content.

## HEXUMI

The viewer lives in `src/components/hexumi/`. Its only control is Play/Pause. The robot walks forward in a fixed view, starts automatically when visible, and pauses offscreen. Manual pauses persist when scrolling away and back. Reduced motion still disables the page transitions. Its prepared geometry includes the Pi and ports. Edit its wording in `content/projects/hexumi.md`. Keep the CAD credits. The rendering is a kinematic preview with illustrative wiring and minor board details.

## Add experience

Copy [the experience template](content/templates/experience.md) into `content/experience/`. Update the role, organization, date range, photo, credit and source. Put image files directly in `public/images/` and reference them as `/images/name.webp`. The layout crops photos to a wide frame and displays them in monochrome. Check that the subject is visible on both desktop and phone.

## Preview and publish

Run `npm run check` and `npm run build`. Review `git status` and the changes before committing. A content-only update might look like this.

```sh
git add content public/images public/videos
git diff --cached --stat
git commit -m "Update selected projects"
git push origin main
```

The Pages workflow runs on a push to main. To undo a published edit use GitHub’s revert feature or `git revert` on the relevant commit, then push the revert. Never edit generated files in dist/.

## Media credits

The AMZ and ETH photographs were selected for the approved mockup. Confirm permission for public reuse or replace them with approved images before publishing. Keep the captions and source links current.

- [AMZ Racing](https://www.amzracing.ch/en) · [Frank Schaufelberger, track photo](https://amz-strapi-media-prod-01.f712.gos3.io/AMZ_Frank_Schaufelberger_9513_0_e546f9f2d2.jpg)
- [Research Zeilinger, ETH Zurich](https://idsc.ethz.ch/research-zeilinger.html) · [Research image](https://idsc.ethz.ch/research-zeilinger/_jcr_content/par/singletopicoverview/image.imageformat.1564x880.181623335.jpg)
- [Real-World Robotics, ETH Zurich](https://rwr.ethz.ch/) / Three photos supplied by Max. The image list in `content/experience/real-world-robotics.md` sets the order from left to right.
- Simulations and robot rendering come from the GitHub repository linked in each project. The clips and images are local copies. Updating the source repositories will not automatically replace them.
- Inter is self-hosted under the [SIL Open Font License](public/fonts/Inter-OFL.txt).

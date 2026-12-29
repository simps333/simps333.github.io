# Stanford Improvisors website

[Open the website](https://simps333.github.io/) · [Edit the homepage](https://simps333.github.io/edit.html)

## Updating the site

1. Open any page and choose **Edit site** at the bottom. Use the editor password kept by the SImps. Never put it in this repository.
2. Click text to rewrite it. Select text before choosing Bold, Italic, or Link. Choose Format text for headings, alignment, links and lists. Click a roster photo to change its name or bio. Choose Reorder to drag photos into place or use the arrows. Add text or photo sections at the bottom of any page. Under the homepage slideshow and roster, use Add slide or Add member. Click a roster photo to move or remove a member.
3. Check **Preview** and choose **Publish**. Wait for **Published**, then check the public page in a separate tab. Publish before leaving a page. Discard resets that page to its last published state. The editor forgets the password when you leave. Saved drafts in the same browser can be restored if the published page has not changed. On a shared device, discard unpublished changes before leaving.
4. For a new season or show page, add a matching HTML file, update pages.json with the new page and its links, and add its slug to the private editor's allowed routes. Use one of the existing seasons as a template.

## Where the files live

GitHub Pages serves main from the repository root. The HTML files load site.js, style.css, theme.css, pages.json and photos.json. The original SImps photos are mapped to web-sized WebP copies under photos/. The Squarespace URLs in the JSON serve as lookup keys. The Social gallery is a snapshot with links to the original Instagram posts. Hire Us opens an email draft that the visitor sends.

The Google Apps Script project **SImps Website Editor** belongs to the group's booking account. Published edits are stored separately in Script Properties and take precedence over the matching blocks in pages.json. Changes in the visual editor do not create Git commits. Keep the block order stable when editing the original JSON. If the service is unavailable, the site can still load the original GitHub copy.

The editor is best for text, captions and small images. For a whole roster or large photos, upload web-sized files to the photos folder on GitHub and enter /photos/filename.webp in the editor. The service limits total edit storage to about 480 KB and checks for simultaneous changes. Keep a backup of published changes before modifying the script or reorganizing pages. The public read endpoint in site.js accepts ?page=index or another page slug and returns the current edits as JSON.

## Handoff

- Verify incoming officers have access to the GitHub repository, group Google account, domain registrar and recovery methods before removing outgoing maintainers. Give collaborators individual access. Keep passwords in the group's password manager.
- The editor password is separate from Google and GitHub. To rotate it, generate a new password proof using the proof function in editor.js in a private development environment. Set the private script's verifier to the SHA-256 hex digest of the UTF-8 proof, and deploy a new version to the existing web app URL. Never commit the proof or password.
- Test an edit, a gallery and a booking draft with the new maintainer. No local checkout is required. Use GitHub's web editor or github.dev for code changes.

The original bio text and the existing Adobe-hosted webfont embed are in original.js. The editor uses Quill 2.0.3 and SortableJS 1.15.6, loaded on demand.

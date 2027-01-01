# Wedding invitation

A static wedding invitation website. Kuldeep and Pragati each have their own invite details, so names, functions, venues, colours, and copy can be edited separately.

This is an original site for a personal wedding invitation. It is ready to host later on GitHub Pages.

## Edit the invitation

1. Open `data/kuldeep.json` for Kuldeep's invite, or `data/pragati.json` for Pragati's invite.
2. Change couple names, dates, events, venue, dress code, theme colours, and `wedding.hashtag`. Leave the hashtag empty to hide it.
3. For any celebration, add an optional `mapUrl` to show an **Open in Maps** button. Leave `mapUrl` out, or set it to `""`, to hide the button for that event.
4. The Our Moments gallery is hidden for now. The code is still in the project. Set `gallery.enabled` to `true` in the invite JSON when you want to add photos.
5. Save and refresh the page.

## WhatsApp link preview

WhatsApp reads the Open Graph tags in each invite page. The preview photo is a dedicated 1200 × 630 image, not the opening screen.

- Pragati's invite uses `pragati/whatsapp-invite.jpg`
- Kuldeep's invite uses `kuldeep/whatsapp-invite.jpg`
- The home page uses `assets/preview/whatsapp-invite.jpg`

After you push and the GitHub Pages deploy finishes, paste the invite link into a new WhatsApp chat. WhatsApp caches previews, so an older chat may keep showing the previous card for a while.

Kuldeep's invite keeps his name first. Pragati's invite keeps her name first. Each file has its own `events` and `schedule`, so the two invitations can list different functions.

## Preview locally

JSON loading needs a local server. From this folder:

```bash
python3 -m http.server 8080
```

Then open [http://localhost:8080/kuldeep/](http://localhost:8080/kuldeep/) or [http://localhost:8080/pragati/](http://localhost:8080/pragati/). The home page at [http://localhost:8080](http://localhost:8080) links to both invites.

If port 8080 is already in use, open that address directly or start the server on another port such as `8081`.

## Background music

The invitation looks for `assets/music/wedding-song.mp3`.

1. Export your song as an MP3.
2. Replace `assets/music/wedding-song.mp3` with your file, keeping the same filename.
3. If you use a different filename, update `music.src` in `data/kuldeep.json` and `data/pragati.json`.
4. Keep the path relative, for example `assets/music/wedding-song.mp3`, so it works on GitHub Pages.

If the music file is present, the invitation starts the song automatically. Guests enter with **View invitation**, and music always plays with that entry. After entering, the floating player can play, pause, or mute the song while moving between sections. If the music file is missing, the player stays hidden.

## RSVP and guestbook

RSVP and guestbook are currently hidden. The code is still in the project.

Wishes and RSVP replies would save only in each guest's own browser (`localStorage`). Other guests would not see them, and you would not receive them, because this site has no backend.

To show either section later, set `rsvp.enabled` or `guestbook.enabled` to `true` in the matching invite JSON. A shared list for every guest would need a form service or backend.

## Deploy to GitHub Pages

This site publishes with GitHub Actions.

1. Push this project to a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Open the **Actions** tab. The **Deploy to GitHub Pages** workflow should start after a push to `main`. You can also run it manually with **Run workflow**.
5. When the workflow finishes, the invitations are available at:
   - `https://<username>.github.io/<repository>/kuldeep/`
   - `https://<username>.github.io/<repository>/pragati/`

Use relative paths only, which this project already does, so it works both as a project site and from a local server.

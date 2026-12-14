# WAF Developers website

A static site: `index.html`, `about.html`, `contact.html`, plus the `css/`, `js/`, `img/` and `data/` folders.

## Run it locally
Open the folder in VS Code and start Live Server on `index.html`. Double-clicking the files will not load the team list.

## Add yourself to the team page
No code changes needed.

1. Put your photo in the `img/members/` folder. Any photo works (`.jpg`, `.jpeg`, `.png` or `.webp`). The page crops it to a passport shape, so a portrait photo with your face near the top looks best. Resize it to about 600 pixels wide first so the page stays fast.
2. Add your entry at the end of `data/members.json`:

```json
{
  "name": "Your Name",
  "role": "Your role",
  "bio": "One line about you.",
  "photo": "your-photo.jpg",
  "github": "https://github.com/your-username",
  "linkedin": "https://www.linkedin.com/in/your-profile"
}
```

3. Set `"photo"` to your file's exact name, including capital letters and the extension (`Joe.JPG` and `joe.jpg` are different files online). You can also paste a full `https://` image link instead.
4. Put a comma after the entry before yours, but none after the last one. Commit and push, and the page updates by itself.

`role`, `bio`, `github` and `linkedin` are optional. With no photo, or a wrong file name, a silhouette shows. Open the browser console (F12) to see which file the page could not find.

## Adding members from the site
`join.html` lets new members submit their details and photo, and an admin approves them. It needs the backend: see `API.md`, then set `JOIN_URL` in `js/join.js` and `MEMBERS_API` in `js/main.js`. Until then, use the steps above.

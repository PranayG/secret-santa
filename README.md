# Secret Santa Tree

A six-player Secret Santa game. Everyone picks their name, gets a random funny secret phrase, submits three wishes, then taps an ornament on the tree to open a gift box showing who they are gifting and that person's wish list. Couples never draw each other, and the organizer never sees who draws whom.

Static site (GitHub Pages) + Firebase Firestore for shared state. Draw results are stored encrypted, and each phrase unlocks only its owner's result.

## Set it up (about 15 minutes, free)

### 1. Firebase
1. Go to https://console.firebase.google.com and create a project (turn Google Analytics off).
2. Build > Firestore Database > Create database. Pick any region and start in **production mode**.
3. Firestore > Rules tab: paste the contents of `firestore.rules` and click Publish.
4. Project settings (gear) > Your apps > Web (`</>`) > register an app. Copy the `firebaseConfig` values into `firebase-config.js`.

### 2. GitHub Pages
1. Create a new public repository, for example `secret-santa`.
2. Upload `index.html`, `db.js`, `firebase-config.js`, `firestore.rules` and `README.md` to the repository root.
3. Settings > Pages > Build and deployment: Source = Deploy from a branch, Branch = `main`, folder = `/ (root)`. Save.
4. After a minute your link appears: `https://<your-username>.github.io/secret-santa/`

### 3. Play
- Organizer: open `https://<your-username>.github.io/secret-santa/#organizer` once, enter the six names and mark the two couples. Bookmark that link: the `#organizer` part also shows a "Start a new game" button at the bottom.
- Everyone else (and you, as a player): open the link without `#organizer`, pick your name, copy the secret phrase, type it back to confirm, add three wishes.
- When all six have joined, the draw runs by itself. Then everyone reopens the link, enters their phrase and taps an ornament.

## Good to know
- A lost phrase cannot be recovered. The organizer's "Start a new game" wipes everyone's joins and draws.
- Wish lists are stored as plain text in Firestore, but the app only shows a list to the person who drew it. The draw itself is encrypted.
- Whoever joins last has the pairs in their browser memory for a moment while the draw is made, and nothing displays them. If you want to be sure you cannot see them, join before the last person.
- The Firestore rules allow anyone with the link to write to this tiny game. Delete the Firebase project when the party is over.

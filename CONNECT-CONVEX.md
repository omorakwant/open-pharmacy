# Connect to Convex

If **nothing happened** when you ran the link command (e.g. no browser opened, or it said "Cannot prompt in non-interactive terminals"), use **Option B** below.

---

## Option A: Link from terminal (if your terminal is interactive)

1. Open a **terminal** in Cursor: **Ctrl+`** (backtick) or **View → Terminal**.
2. Make sure you’re in the project root: `cd /home/odahriz/goinfre/repos/open-pharmacy` (or your repo path).
3. Use Node 20 and run the link (paste the whole block):

```bash
export NVM_DIR="/goinfre/odahriz/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh" && nvm use 20 && npm run convex:link
```

4. When it asks **“Would you like to login to your account?”** type **y** and press **Enter**.
5. Complete login in the browser; create or link a project. When it finishes, you’re done.

---

## Option B: Connect using only the dashboard (no CLI login)

Do everything in the browser and in `.env.local`. Then push the backend once with a deploy key.

### Step 1: Create project and get the URL

1. Open **https://dashboard.convex.dev** in your browser.
2. **Log in or sign up** (GitHub, Google, or email).
3. Click **“Create a project”** (or **“New project”**). Name it e.g. `open-pharmacy`.
4. After it’s created, open the project. On the **Overview** or **Settings** page you’ll see your **deployment URL**, e.g.  
   `https://happy-animal-123.convex.cloud`.

### Step 2: Put the URL in `.env.local`

1. In your project, open **`.env.local`** (create it from **`.env.local.example`** if needed).
2. Set the URL (use your real URL from the dashboard):

```env
NEXT_PUBLIC_CONVEX_URL=https://YOUR-DEPLOYMENT-NAME.convex.cloud
```

3. Save the file.

### Step 3: Create a deploy key and push the backend

1. In the Convex dashboard, open your project → **Settings** (or **Deploy keys**).
2. Create a **deploy key** (e.g. “Local dev”). Copy the key (it looks like `prod:something|eyJ...`).
3. In the same terminal (with Node 20), set the key and push (replace `YOUR_KEY` with the key you copied):

```bash
export NVM_DIR="/goinfre/odahriz/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh" && nvm use 20
export CONVEX_DEPLOY_KEY='YOUR_KEY'
npx convex deploy
```

4. When deploy finishes, your app is connected. Run `npm run dev:turbo` and open http://localhost:3000.

---

## Check that it’s connected

- **`.env.local`** contains a real `NEXT_PUBLIC_CONVEX_URL` (not `placeholder`).
- In the dashboard, your project shows **Functions** and **Data** (e.g. `pharmacies` table after you run the scraper).

If something still doesn’t work, say what you see (e.g. “I ran X and the terminal said Y” or “the dashboard shows Z”).

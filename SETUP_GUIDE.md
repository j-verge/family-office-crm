# FO Intel — Complete Setup Guide
## Step-by-step. No prior experience needed.

---

## OVERVIEW — What you're building

You're setting up three things:

1. **Supabase** — the database that stores all your data and handles logins
2. **Your React app** — the interface your team uses (already built for you)
3. **Vercel** — puts the interface online so your team can access it from a URL

Total setup time: ~45 minutes

---

## PREREQUISITES — Install these first (one-time)

### 1. Install Node.js
Node.js is the software that runs your app code.

1. Go to https://nodejs.org
2. Click the **"LTS" download button** (left button, recommended)
3. Run the installer, click through all defaults
4. Open Terminal (Mac: press Cmd+Space, type "Terminal") or Command Prompt (Windows)
5. Type `node --version` and press Enter
6. You should see something like `v20.x.x` — that means it worked

### 2. Install Git
Git is how you send your code to Vercel.

- **Mac**: Open Terminal, type `git --version`. If not installed, it will prompt you to install it. Click Install.
- **Windows**: Go to https://git-scm.com/downloads, download and install with all defaults.

### 3. Create a GitHub account
1. Go to https://github.com and sign up (free)
2. Choose a username (this will be part of your repo URL)
3. Verify your email

---

## PART 1 — SUPABASE SETUP

### Step 1: Create your Supabase account
1. Go to https://supabase.com
2. Click **Start your project** (it's free)
3. Sign up with GitHub (easiest) or email

### Step 2: Create a new project
1. Once logged in, click **New project**
2. Fill in:
   - **Name**: `family-office-crm` (or anything you want)
   - **Database Password**: Create a strong password — **save this somewhere safe**
   - **Region**: Choose the one closest to you (e.g., US East)
3. Click **Create new project**
4. Wait 60–90 seconds while it provisions. You'll see a loading screen.

### Step 3: Run the database schema
This creates all your tables (the structure that holds your data).

1. In your Supabase project, click **SQL Editor** in the left sidebar
2. Click **New query**
3. Open the file `schema.sql` from the project files you downloaded
4. Copy the **entire contents** and paste into the SQL editor
5. Click **Run** (or press Cmd+Enter / Ctrl+Enter)
6. You should see: `Success. No rows returned`
7. If you see any red errors, check that you copied the full file

### Step 4: Import your data
This loads all 25 family offices from Batch 1 into your database.

1. Still in SQL Editor, click **New query** again
2. Open `data_import.sql` from your project files
3. Copy the entire contents, paste, and click **Run**
4. You should see: `Success. 25 rows affected` (or similar)

### Step 5: Get your API credentials
Your app needs these to connect to your database.

1. In the left sidebar, click **Project Settings** (gear icon at the bottom)
2. Click **API** in the settings menu
3. You'll see two values — **copy both and save them**:
   - **Project URL** — looks like `https://abcdefghijkl.supabase.co`
   - **anon public key** — a long string starting with `eyJ...`
4. Keep these handy — you'll need them in Part 3

### Step 6: Configure authentication
This allows email/password logins.

1. In the left sidebar, click **Authentication**
2. Click **Providers** (under Configuration)
3. Make sure **Email** is enabled (it usually is by default)
4. Click **URL Configuration** (still in Authentication settings)
5. Under **Site URL**, enter your Vercel URL — you'll get this in Part 2.
   For now, enter `http://localhost:5173` temporarily
6. Click **Save**

---

## PART 2 — GET THE APP FILES ONTO YOUR COMPUTER

### Step 1: Create a GitHub repository
1. Go to https://github.com and log in
2. Click the **+** button in the top right, then **New repository**
3. Name it `family-office-crm`
4. Set it to **Private** (important — this has your business data)
5. Leave all other settings as-is
6. Click **Create repository**
7. You'll see a page with setup instructions — leave this tab open

### Step 2: Move the project files to your computer

The project files you downloaded should be in a folder called `family-office-crm`. 

If you received a zip file:
1. Unzip it
2. You should have a folder called `family-office-crm` with all these files inside:
   ```
   family-office-crm/
   ├── package.json
   ├── vite.config.js
   ├── index.html
   ├── .env.example
   ├── schema.sql
   ├── data_import.sql
   └── src/
       ├── main.jsx
       ├── App.jsx
       ├── supabaseClient.js
       ├── index.css
       ├── Login.jsx
       ├── OfficeList.jsx
       ├── OfficeDetail.jsx
       └── TeamManagement.jsx
   ```

### Step 3: Create your environment file
This tells your app how to connect to Supabase.

1. In the `family-office-crm` folder, find the file called `.env.example`
2. Duplicate it and rename the copy to `.env` (remove the `.example` part)
3. Open `.env` in a text editor (Notepad on Windows, TextEdit on Mac)
4. Replace the placeholder values with your actual Supabase credentials from Part 1, Step 5:
   ```
   VITE_SUPABASE_URL=https://your-actual-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJyour-actual-anon-key-here
   ```
5. Save the file

### Step 4: Push your code to GitHub
Open Terminal (or Command Prompt), navigate to your project folder, and run these commands one at a time:

```bash
# Navigate to your project folder
# Replace /path/to/ with the actual location on your computer
cd /path/to/family-office-crm

# Initialize git
git init

# Add all files
git add .

# Create first commit
git commit -m "Initial setup"

# Connect to your GitHub repo
# Replace YOUR_USERNAME with your actual GitHub username
git remote add origin https://github.com/YOUR_USERNAME/family-office-crm.git

# Push your code
git branch -M main
git push -u origin main
```

If prompted for GitHub credentials, enter your username and password (or use a Personal Access Token if you have 2FA enabled — GitHub will guide you).

---

## PART 3 — VERCEL DEPLOYMENT

Vercel takes your GitHub code and puts it on the internet automatically.

### Step 1: Create your Vercel account
1. Go to https://vercel.com
2. Click **Sign Up**
3. Choose **Continue with GitHub** — this links your accounts automatically

### Step 2: Import your project
1. Once logged into Vercel, click **Add New...** > **Project**
2. You'll see your GitHub repos listed — find `family-office-crm` and click **Import**
3. On the configuration screen:
   - Framework preset should auto-detect as **Vite** — if not, select it manually
   - Leave all other settings as default
4. **Before clicking Deploy**, click **Environment Variables** to expand that section
5. Add these two variables (click **Add** for each):
   - Name: `VITE_SUPABASE_URL` | Value: your Supabase Project URL
   - Name: `VITE_SUPABASE_ANON_KEY` | Value: your Supabase anon key
6. Click **Deploy**

### Step 3: Get your live URL
1. Vercel will build and deploy your app (takes about 1–2 minutes)
2. When done, you'll see a success screen with your URL — something like:
   `https://family-office-crm-yourname.vercel.app`
3. **Copy this URL** — this is the link you share with your team

### Step 4: Update Supabase with your live URL
1. Go back to Supabase > Authentication > URL Configuration
2. Replace `http://localhost:5173` with your actual Vercel URL
3. Click **Save**

---

## PART 4 — FIRST LOGIN & SETUP

### Step 1: Create your admin account
1. Open your app URL in a browser
2. On the login screen, you need to create your first account
3. Go to Supabase > Authentication > Users > **Add user** > **Create new user**
4. Enter your email and a strong password, click **Create User**
5. Go back to your app URL and log in with those credentials

### Step 2: Make yourself admin
By default, all new users are "member" role. To make yourself admin:

1. Go to Supabase > **Table Editor** (left sidebar)
2. Click on the `team_profiles` table
3. Find your row (your email)
4. Click on the `role` cell and change it from `member` to `admin`
5. Click the green checkmark to save

Now when you log into the app, you'll see the **Team** section in the sidebar.

### Step 3: Add team members
1. Go to the **Team** section in your app sidebar
2. Click **Invite Member**
3. Share the app URL with your team members
4. They go to the URL, and you create their accounts the same way (Supabase > Auth > Add user)
5. After they log in, they'll appear in your team list
6. You can then change their role to admin or keep as member

---

## PART 5 — TESTING YOUR APP

Before sharing with the team, verify these work:

- [ ] Login/logout works
- [ ] Database loads all 25 offices
- [ ] Filters work (try filtering by State: AL)
- [ ] Click an office to see the detail page
- [ ] Edit an office (change a field, save, confirm it persisted)
- [ ] Log outreach (Outreach Log tab, + Log Outreach button)
- [ ] Export CSV (↓ Export CSV button in top right)
- [ ] Team management (if you're admin, you see the Team link in sidebar)

---

## MAKING UPDATES

If you need to change anything in the code later:

1. Edit the files on your computer
2. Open Terminal in the project folder
3. Run:
   ```bash
   git add .
   git commit -m "describe what you changed"
   git push
   ```
4. Vercel automatically re-deploys within 1–2 minutes

---

## COMMON ISSUES

**"Invalid login credentials"**
- Double-check email and password. Try resetting from Supabase Auth > Users.

**App loads but shows no data**
- Check that your `.env` variables are set correctly in Vercel (Dashboard > Your Project > Settings > Environment Variables)
- Make sure you ran both `schema.sql` and `data_import.sql`

**"Failed to fetch" or connection error**
- Verify your Supabase URL and anon key are correct (no extra spaces)

**Vercel build fails**
- Check that all files from the `src/` folder were included in your push
- Make sure `package.json` was included

---

## NEED HELP?

- Supabase docs: https://supabase.com/docs
- Vercel docs: https://vercel.com/docs
- For app-specific issues, ask in your next Claude session with: "I'm continuing the family office CRM project — [describe your issue]"

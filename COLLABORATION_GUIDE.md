# GitHub Setup and Team Collaboration Guide

## Step 1: Create GitHub Repository

1. Go to [GitHub](https://github.com)
2. Click the "+" icon in the top right → "New repository"
3. Fill in the details:
   - **Repository name**: `skill-learning-management-system` (or your preferred name)
   - **Description**: "Full-stack Learning Management System with Spring Boot and React"
   - **Visibility**: Choose "Public" or "Private"
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
4. Click "Create repository"

## Step 2: Push Your Code to GitHub

After creating the repository, GitHub will show you commands. Run these in your terminal:

```bash
# Navigate to your project
cd "c:\Users\kella\OneDrive\Documents\infosys-internship\Skill\Skill"

# Add GitHub repository as remote (replace YOUR_USERNAME and YOUR_REPO_NAME)
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Push your code to GitHub
git branch -M main
git push -u origin main
```

## Step 3: Invite Team Members

### For Repository Owner:
1. Go to your repository on GitHub
2. Click "Settings" tab
3. Click "Collaborators" in the left sidebar
4. Click "Add people"
5. Enter teammate's GitHub username or email
6. Select permission level:
   - **Write**: Can push code, create branches
   - **Maintain**: Can manage issues, PRs (recommended for team members)
   - **Admin**: Full access (for co-leads)
7. Click "Add [username] to this repository"

## Step 4: Team Members Clone the Repository

Team members should run:

```bash
# Clone the repository (they'll get this URL from GitHub)
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Navigate into the project
cd YOUR_REPO_NAME

# Install dependencies
cd auth-frontend
npm install

cd ../auth-backend
mvn clean install
```

## Collaboration Workflow

### For Team Members Working on Features:

1. **Always start by pulling latest changes:**
```bash
git pull origin main
```

2. **Create a new branch for your feature:**
```bash
git checkout -b feature/your-feature-name
# Examples:
# git checkout -b feature/user-profile
# git checkout -b feature/course-enrollment
# git checkout -b bugfix/login-validation
```

3. **Make your changes and commit regularly:**
```bash
git add .
git commit -m "Descriptive message about what you changed"
```

4. **Push your branch to GitHub:**
```bash
git push origin feature/your-feature-name
```

5. **Create a Pull Request (PR) on GitHub:**
   - Go to the repository on GitHub
   - Click "Pull requests" → "New pull request"
   - Select your branch
   - Add description of changes
   - Request review from teammates
   - Click "Create pull request"

6. **After PR is approved and merged, update your local main:**
```bash
git checkout main
git pull origin main
git branch -d feature/your-feature-name  # Delete old feature branch
```

## Branch Naming Conventions

- `feature/feature-name` - New features
- `bugfix/bug-description` - Bug fixes
- `hotfix/critical-fix` - Urgent production fixes
- `refactor/what-was-refactored` - Code refactoring
- `docs/what-was-documented` - Documentation updates

## Commit Message Best Practices

Good commit messages:
```
✅ Add user authentication with JWT
✅ Fix course deletion bug in admin panel
✅ Update README with setup instructions
✅ Refactor CourseController for better readability
```

Bad commit messages:
```
❌ update
❌ fixes
❌ changes
❌ asdf
```

## Handling Merge Conflicts

If you get merge conflicts:

1. Pull the latest changes:
```bash
git pull origin main
```

2. Git will tell you which files have conflicts
3. Open the conflicting files and look for:
```
<<<<<<< HEAD
Your changes
=======
Their changes
>>>>>>> branch-name
```

4. Manually resolve by keeping what you need, removing conflict markers
5. After resolving:
```bash
git add .
git commit -m "Resolve merge conflicts"
git push
```

## Daily Workflow Summary

**Start of day:**
```bash
git checkout main
git pull origin main
git checkout -b feature/my-new-feature
```

**During work:**
```bash
git add .
git commit -m "Meaningful commit message"
```

**End of day / When ready to share:**
```bash
git push origin feature/my-new-feature
# Then create Pull Request on GitHub
```

## Useful Git Commands

```bash
# Check current status
git status

# See commit history
git log --oneline

# See which branch you're on
git branch

# Switch to another branch
git checkout branch-name

# Discard changes in a file
git checkout -- filename

# See what changed
git diff

# Stash changes temporarily
git stash
git stash pop  # to get them back
```

## Tips for Smooth Collaboration

1. **Pull before you push** - Always get latest changes first
2. **Commit often** - Small, frequent commits are better than large ones
3. **Write clear commit messages** - Help teammates understand what changed
4. **Don't commit sensitive data** - Check .gitignore includes passwords, API keys
5. **Review before pushing** - Use `git status` and `git diff` to check changes
6. **Communicate** - Let team know what you're working on
7. **Test before PR** - Make sure your code works before requesting review

## Project-Specific Notes

### Files that should NOT be committed (already in .gitignore):
- `node_modules/`
- `target/`
- `uploads/` (uploaded files)
- `.env` (environment variables)
- IDE settings (.vscode, .idea)

### Before pushing, test:
- Backend starts without errors
- Frontend compiles and runs
- No sensitive credentials in code

## Getting Help

- Git documentation: https://git-scm.com/doc
- GitHub guides: https://guides.github.com/
- Ask teammates for code review
- Use GitHub Issues to track bugs and features

---

**Remember**: Communication is key to successful collaboration! 🚀

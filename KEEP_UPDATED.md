# 🔄 Keep Your IMDB App Updated

## Quick Reference

| Task | Command | Frequency |
|------|---------|-----------|
| 📊 Update data | `bash update-data.sh` | Monthly |
| 📦 Update deps | `bash update-deps.sh` | Quarterly |
| 🏥 Health check | `bash maintenance.sh` | Weekly |
| 💾 Git commit | `git commit -m "..."` | After changes |
| 🚀 Deploy | `git push origin main` | As needed |

---

## 1. Update IMDB Data

IMDB releases updated datasets regularly. Update when new movies are released:

```bash
bash update-data.sh
```

**What it does:**
- ✓ Downloads latest IMDB datasets
- ✓ Backs up old data (timestamped)
- ✓ Extracts new TSV files
- Restart the API: `npm start`

**Automatic rollback if needed:**
```bash
# Restore previous version
cp backups/title.basics.tsv.20260128 title.basics.tsv
npm start
```

---

## 2. Update Dependencies

Every month, check for security updates:

```bash
bash update-deps.sh
```

**What it does:**
- ✓ Updates npm packages
- ✓ Checks for security vulnerabilities
- ✓ Runs audit on both API & frontend
- Review warnings and commit changes

---

## 3. Version Control (Git)

Track all changes:

```bash
# Check status
git status

# Stage changes
git add .

# Commit with message
git commit -m "Add feature: video search"

# Push to GitHub
git push origin main
```

**Example commit messages:**
- `feat: add watchlist feature`
- `fix: search results pagination`
- `chore: update dependencies`
- `docs: update README`

---

## 4. Maintenance Checklist

**Monthly:**
- [ ] Run `bash update-data.sh`
- [ ] Check `git status` and commit changes
- [ ] Review any error logs

**Quarterly:**
- [ ] Run `bash update-deps.sh`
- [ ] Test all features after updates
- [ ] Review `MAINTENANCE.md` for improvements

**Yearly:**
- [ ] Full security audit: `npm audit`
- [ ] Plan next phase (SQLite/PostgreSQL)
- [ ] Review server logs and performance

---

## 5. Scaling Roadmap

### Current (TSV Files)
- ✅ Free, simple
- ✅ Works for 12M+ records
- ⚠️ Limited search speed

### Phase 2 (SQLite)
- Migrate to local database
- Add indexing for fast searches
- ~1-2 hours work

### Phase 3 (PostgreSQL)
- Scale to multiple servers
- User accounts & watchlists
- Deploy to AWS/Heroku

---

## 6. Monitor Performance

Check if API is running:

```bash
# Health check
curl http://localhost:3000/api/health | python3 -m json.tool

# View logs
tail -f maintenance.log
```

---

## 7. Backup Strategy

**Automatic backups created in:**
- `/backups/` - Data backups (timestamped)
- `.git/` - Code version history (via Git)

**Manual backup:**
```bash
# Backup data
cp -r . ~/imdb-backup-$(date +%Y%m%d)

# Backup to cloud (optional)
# aws s3 sync . s3://my-bucket/imdb/
```

---

## 8. Common Maintenance Tasks

### "New data isn't showing"
```bash
bash update-data.sh
npm start
```

### "API is slow"
- Check CPU/memory: `top`
- Increase data limit in `server.js`
- Plan migration to SQLite/PostgreSQL

### "Dependencies have vulnerabilities"
```bash
npm audit fix
npm test  # if you have tests
git commit -m "chore: fix security vulnerabilities"
```

### "Everything is broken"
```bash
# Restore from backup
git checkout HEAD -- .
npm install
npm start
```

---

## 📝 Maintenance Log

All maintenance actions are logged in:
```
maintenance.log
```

View recent activity:
```bash
tail -20 maintenance.log
```

---

## 🎯 Next Steps

1. **This week:** Run `bash update-data.sh` to get latest data
2. **Next month:** Set up Git for version control
3. **Quarterly:** Plan migration to SQLite for better performance
4. **Yearly:** Consider PostgreSQL for production scaling

---

**Questions? Check these files:**
- [MAINTENANCE.md](MAINTENANCE.md) - Detailed maintenance guide
- [GIT_WORKFLOW.md](GIT_WORKFLOW.md) - Git version control
- [README.md](README.md) - API documentation

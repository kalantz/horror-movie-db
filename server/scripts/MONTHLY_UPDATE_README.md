# Monthly Horror Movie Database Update

This directory contains a script that automatically fetches and imports newly released horror movies from TMDb.

## Quick Start

### Manual Run
```powershell
cd C:\kalantz\horror-movie-db
npm run monthly-update
```

### Automated Monthly Scheduling (Windows Task Scheduler)

1. **Open Task Scheduler**: Press `Win + R`, type `taskschd.msc`, press Enter

2. **Create Basic Task**:
   - Click "Create Basic Task..." in the right panel
   - Name: `Horror Movie DB Monthly Update`
   - Description: `Fetch new horror movies from TMDb monthly`
   - Click "Next"

3. **Trigger**:
   - Select "Monthly"
   - Click "Next"
   - Set Start date and time (e.g., 1st day of month at 2:00 AM)
   - Click "Next"

4. **Action**:
   - Select "Start a program"
   - Click "Next"
   - Program/script: `C:\Program Files\nodejs\node.exe`
   - Add arguments: `C:\kalantz\horror-movie-db\server\scripts\monthlyUpdate.js`
   - Start in: `C:\kalantz\horror-movie-db`
   - Click "Next", then "Finish"

### Alternative: PowerShell Scheduled Task
```powershell
# Run as Administrator
$action = New-ScheduledTaskAction -Execute "node.exe" -Argument "C:\kalantz\horror-movie-db\server\scripts\monthlyUpdate.js" -WorkingDirectory "C:\kalantz\horror-movie-db"
$trigger = New-ScheduledTaskTrigger -Monthly -DaysOfMonth 1 -At 2am
$principal = New-ScheduledTaskPrincipal -UserId "$env:USERNAME" -LogonType S4U
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -RunOnlyIfNetworkAvailable
Register-ScheduledTask -TaskName "Horror Movie DB Monthly Update" -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Description "Automatically fetch new horror movies from TMDb"
```

## What It Does

- Fetches horror movies released in the last 60 days (catches delayed releases)
- Deduplicates via `tmdb_id` (skips existing movies)
- Enriches with full details, actors, and producers
- Logs results to `.monthly_update_log.json`
- Keeps last 12 months of logs

## Logs

Check update history:
```powershell
cat server\scripts\.monthly_update_log.json
```

Each log entry includes:
- Timestamp
- Date range searched
- Movies found
- Movies imported
- Movies skipped
- Duration
- Sample skip reasons

## Troubleshooting

**Task doesn't run:**
- Verify Node.js path: `Get-Command node` in PowerShell
- Check `.env` file has `TMDB_API_KEY`
- Review Task Scheduler History (enable in Actions menu)

**No new movies:**
- Normal if no recent releases
- Check logs for skip reasons (already in DB)

**API rate limits:**
- Script respects TMDb rate limits (40 req/10s)
- Max 20 pages (~400 movies) per run to avoid overload

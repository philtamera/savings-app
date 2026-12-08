# 💰 Savings Tracker

A simple savings app for tracking money that comes in and goes out of your savings, all in PHP (₱).

## Features
- **Multiple pots** (e.g. Emergency Fund, Travel), each with its own balance and an optional **goal + progress bar** and target date
- **Entries**: date, incoming/outgoing, amount, pot, category, and reason
- **Running balance** after each entry, for one pot or for all pots combined
- **Monthly summary** of money in, money out, net, and end balance, plus spending by category
- **Export to CSV**, which opens in Excel or Google Sheets
- **Backup/restore** as a JSON file

## Where your data lives
Your entries are saved in your browser's local storage, only on the device you use. Nothing is sent to a server.
Download a backup from **Settings** now and then. You can also use the backup to move your data to another device.

## Hosting
This is one `index.html` file with no build step. It's hosted with GitHub Pages: go to **Settings → Pages → Deploy from branch → `main` / root**.
On your phone, open the link and choose **Add to Home Screen** to use it like an app.

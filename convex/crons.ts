import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Weekly run: refresh pharmacy on-duty data from scraped sources
crons.weekly(
  "weekly-pharmacy-scraper",
  { dayOfWeek: "sunday", hourUTC: 2, minuteUTC: 0 }, // Sunday 02:00 UTC
  internal.scraper.runScraper
);

export default crons;

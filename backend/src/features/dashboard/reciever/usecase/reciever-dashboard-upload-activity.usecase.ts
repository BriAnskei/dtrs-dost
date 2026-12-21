import { Injectable } from "@nestjs/common";
import {
  ReceiverDashboardUploadActivityDto,
  ReceiverDashboardUploadPeriod,
} from "../dto/reciever-dashboard-upload-activity.dto";
import { RecieverDashboardRepository } from "../repository/reciever-dashboard.repository";

const APP_TIME_ZONE = "Asia/Manila";

interface DateBucket {
  startDate: string;
  endDate: string;
  label: string;
}

interface DateRange {
  startDate: string;
  endDate: string;
}

export interface ReceiverDashboardUploadActivityResult {
  period: ReceiverDashboardUploadPeriod;
  granularity: "DAY" | "WEEK";
  dateRange: DateRange;
  totalUploads: number;
  data: {
    label: string;
    startDate: string;
    endDate: string;
    totalUploads: number;
  }[];
}

@Injectable()
export class ReceiverDashboardUploadActivityUsecase {
  constructor(private readonly repository: RecieverDashboardRepository) {}

  async getUploadActivity(
    receiverId: string,
    query: ReceiverDashboardUploadActivityDto,
  ): Promise<ReceiverDashboardUploadActivityResult> {
    const period = query.period ?? ReceiverDashboardUploadPeriod.THIS_WEEK;

    const today = this.getTodayInManila();

    const { buckets, granularity } = this.generateBuckets(period, today);

    const startDate = buckets[0].startDate;
    const endDate = buckets[buckets.length - 1].endDate;

    const activity = await this.repository.getUploadActivity(receiverId, buckets);

    const totalUploads = activity.reduce(
      (total, bucket) => total + bucket.totalUploads,
      0,
    );

    return {
      period,
      granularity,
      dateRange: {
        startDate,
        endDate,
      },
      totalUploads,
      data: activity,
    };
  }

  private generateBuckets(
    period: ReceiverDashboardUploadPeriod,
    today: string,
  ): {
    buckets: DateBucket[];
    granularity: "DAY" | "WEEK";
  } {
    switch (period) {
      case ReceiverDashboardUploadPeriod.LAST_WEEK:
        return {
          buckets: this.generateDailyBuckets(
            this.getPreviousWeekStart(today),
            this.addDays(this.getCurrentWeekStart(today), -1),
          ),
          granularity: "DAY",
        };

      case ReceiverDashboardUploadPeriod.THIS_MONTH:
        return {
          buckets: this.generateMonthlyWeeklyBuckets(today),
          granularity: "WEEK",
        };

      default:
        return {
          buckets: this.generateDailyBuckets(this.getCurrentWeekStart(today), today),
          granularity: "DAY",
        };
    }
  }

  private generateDailyBuckets(startDate: string, endDate: string): DateBucket[] {
    const buckets: DateBucket[] = [];

    let currentDate = startDate;

    while (currentDate <= endDate) {
      buckets.push({
        startDate: currentDate,
        endDate: currentDate,
        label: this.formatDayLabel(currentDate),
      });

      currentDate = this.addDays(currentDate, 1);
    }

    return buckets;
  }

  private generateMonthlyWeeklyBuckets(today: string): DateBucket[] {
    const [year, month] = today.split("-").map(Number);

    const monthStart = `${year}-${String(month).padStart(2, "0")}-01`;

    const buckets: DateBucket[] = [];

    let currentStart = monthStart;

    while (currentStart <= today) {
      const weekday = this.getWeekday(currentStart);

      // Number of days until the next Monday.
      // Monday starts a new full seven-day bucket.
      const daysUntilNextMonday = (8 - weekday) % 7 || 7;

      const nextStart = this.addDays(currentStart, daysUntilNextMonday);

      const currentEnd = this.addDays(nextStart, -1);

      const bucketEnd = currentEnd > today ? today : currentEnd;

      buckets.push({
        startDate: currentStart,
        endDate: bucketEnd,
        label: this.formatRangeLabel(currentStart, bucketEnd),
      });

      currentStart = nextStart;
    }

    return buckets;
  }

  private getTodayInManila(): string {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: APP_TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  }

  private getCurrentWeekStart(date: string): string {
    const weekday = this.getWeekday(date);

    const daysSinceMonday = (weekday + 6) % 7;

    return this.addDays(date, -daysSinceMonday);
  }

  private getPreviousWeekStart(date: string): string {
    return this.addDays(this.getCurrentWeekStart(date), -7);
  }

  private getWeekday(date: string): number {
    const [year, month, day] = date.split("-").map(Number);

    return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  }

  private addDays(date: string, days: number): string {
    const [year, month, day] = date.split("-").map(Number);

    const result = new Date(Date.UTC(year, month - 1, day + days));

    return result.toISOString().slice(0, 10);
  }

  private formatDayLabel(date: string): string {
    const [year, month, day] = date.split("-").map(Number);

    return new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      weekday: "short",
    }).format(new Date(Date.UTC(year, month - 1, day)));
  }

  private formatRangeLabel(startDate: string, endDate: string): string {
    const start = this.formatShortDate(startDate);
    const end = this.formatShortDate(endDate);

    return startDate === endDate ? start : `${start} - ${end}`;
  }

  private formatShortDate(date: string): string {
    const [year, month, day] = date.split("-").map(Number);

    return new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      month: "short",
      day: "numeric",
    }).format(new Date(Date.UTC(year, month - 1, day)));
  }
}

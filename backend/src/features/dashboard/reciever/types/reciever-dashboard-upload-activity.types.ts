export interface UploadActivityBucket {
  startDate: string;
  endDate: string;
  label: string;
}

export interface UploadActivityResult {
  label: string;
  startDate: string;
  endDate: string;
  totalUploads: number;
}

export interface UploadActivityRawResult {
  label: string;
  start_date: string;
  end_date: string;
  total_uploads: string;
}

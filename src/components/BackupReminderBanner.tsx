"use client";

import React, { useState } from "react";
import { useFinancialStore } from "@/context/financial-store";
import { Download, Clock, X, CheckCircle2, HardDriveDownload } from "lucide-react";

export const BackupReminderBanner: React.FC = () => {
  const {
    shouldShowBackupReminder,
    lastBackupExportedAt,
    exportData,
    snoozeBackupReminder,
    dismissBackupReminder,
  } = useFinancialStore();

  const [downloadedToast, setDownloadedToast] = useState(false);

  if (!shouldShowBackupReminder) {
    return null;
  }

  const handleDownload = () => {
    exportData();
    setDownloadedToast(true);
    setTimeout(() => {
      setDownloadedToast(false);
    }, 3500);
  };

  let timeLabel = "Never backed up";
  if (lastBackupExportedAt) {
    const days = Math.floor(
      (Date.now() - new Date(lastBackupExportedAt).getTime()) / (1000 * 60 * 60 * 24)
    );
    if (days <= 0) {
      timeLabel = "Backed up today";
    } else if (days === 1) {
      timeLabel = "Backed up 1 day ago";
    } else {
      timeLabel = `Last backup ${days}d ago`;
    }
  }

  return (
    <div
      role="status"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border border-[#F0A44B]/40 bg-[#F0A44B]/[0.07] dark:bg-[#F0A44B]/[0.09] text-xs"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="w-7 h-7 rounded-lg bg-[#F0A44B]/15 text-[#B87119] dark:text-[#F0A44B] flex items-center justify-center shrink-0">
          {downloadedToast ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-[#16A47B]" />
          ) : (
            <HardDriveDownload className="w-3.5 h-3.5" />
          )}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-fna-text">
              {downloadedToast ? "Backup downloaded" : "Save a local backup"}
            </span>
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#F0A44B]/15 text-[#9C5E12] dark:text-[#F5B971]">
              {timeLabel}
            </span>
          </div>
          <p className="text-[11px] text-fna-subtext truncate">
            Your data is stored on this device. Export a JSON copy to keep it safe.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0 pl-9 sm:pl-0">
        <button
          type="button"
          onClick={() => snoozeBackupReminder(7)}
          className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-fna-subtext hover:text-fna-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <Clock className="w-3 h-3" />
          <span>Remind in 7 days</span>
        </button>

        <button
          type="button"
          onClick={handleDownload}
          className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#171D35] hover:bg-[#232B4C] dark:bg-[#F0A44B] dark:hover:bg-[#E09438] text-white dark:text-[#171D35] transition-colors inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3 h-3" />
          <span>Download Backup (JSON)</span>
        </button>

        <button
          type="button"
          onClick={dismissBackupReminder}
          className="p-1.5 rounded-lg text-fna-muted hover:text-fna-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
          title="Dismiss reminder"
          aria-label="Dismiss backup reminder"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

"use client";

import toast from "react-hot-toast";
import type { CSSProperties } from "react";

/**
 * Satu gaya dasar untuk semua toast; varian hanya menimpa warna.
 * Radius, padding, dan bayangan mengikuti kartu dashboard.
 */
const baseStyle: CSSProperties = {
  borderRadius: "1rem",
  padding: "14px 18px",
  fontSize: "0.8125rem",
  lineHeight: "1.45",
  fontWeight: "500",
  maxWidth: "min(420px, calc(100vw - 2rem))",
  boxShadow: "0 8px 24px rgba(43, 48, 36, 0.12)",
};

const successStyle: CSSProperties = {
  ...baseStyle,
  background: "#F5F7EE",
  color: "#3F482B",
  border: "1px solid #C7D6A8",
};

const errorStyle: CSSProperties = {
  ...baseStyle,
  background: "#FDF1EE",
  color: "#9C4A3F",
  border: "1px solid #E9C3BC",
};

const warnStyle: CSSProperties = {
  ...baseStyle,
  background: "#FBF4E7",
  color: "#8A5B24",
  border: "1px solid #E8D3A8",
};

const infoStyle: CSSProperties = {
  ...baseStyle,
  background: "#F5F7EE",
  color: "#2B3024",
  border: "1px solid #D7DCCB",
};

/** Ikon digambar dengan warna palet, bukan emoji, supaya tidak ada ungu/biru liar. */
function AlertIcon({ color }: { color: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M10 2.6 18.4 17.4H1.6L10 2.6Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M10 7.6v3.9"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="10" cy="14.5" r="0.95" fill={color} />
    </svg>
  );
}

function InfoIcon({ color }: { color: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="10" cy="10" r="8" stroke={color} strokeWidth="1.5" />
      <path
        d="M10 9v4.6"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="10" cy="6.2" r="0.95" fill={color} />
    </svg>
  );
}

function ClockIcon({ color }: { color: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="10" cy="10" r="8" stroke={color} strokeWidth="1.5" />
      <path
        d="M10 5.8V10l2.9 1.8"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export const toastSuccess = (message: string, duration = 3000) =>
  toast.success(message, { duration, style: successStyle });

export const toastError = (message: string, duration = 5000) =>
  toast.error(message, { duration, style: errorStyle });

export const toastWarning = (message: string, duration = 6000) =>
  toast(message, {
    icon: <AlertIcon color="#8A5B24" />,
    duration,
    style: warnStyle,
  });

export const toastLoading = (message: string) =>
  toast.loading(message, { duration: Infinity, style: infoStyle });

export const toastInfo = (message: string, duration = 4000) =>
  toast(message, {
    icon: <InfoIcon color="#6E8143" />,
    duration,
    style: infoStyle,
  });

/** Menetap sampai pengguna berinteraksi, dipakai untuk peringatan sesi. */
export const toastPersistent = (message: string, kind: "clock" | "info" = "info") =>
  toast(message, {
    icon:
      kind === "clock" ? (
        <ClockIcon color="#6E8143" />
      ) : (
        <InfoIcon color="#6E8143" />
      ),
    duration: Infinity,
    style: infoStyle,
  });

export const toastPromise = <T,>(
  promise: Promise<T>,
  messages: {
    loading: string;
    success: string | ((data: T) => string);
    error: string | ((err: Error) => string);
  }
) =>
  toast.promise(promise, messages, {
    loading: { duration: Infinity, style: infoStyle },
    success: { duration: 3000, style: successStyle },
    error: { duration: 5000, style: errorStyle },
  });

export const dismissToast = (toastId: string) => toast.remove(toastId);

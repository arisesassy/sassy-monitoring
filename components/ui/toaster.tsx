import { Toaster as HotToaster } from "react-hot-toast";

/** Radius & spacing mengikuti kartu dashboard (custom-card) agar satu sistem. */
const toastBase = {
  borderRadius: "1rem",
  padding: "14px 18px",
  fontSize: "0.8125rem",
  lineHeight: "1.45",
  fontWeight: "500",
  maxWidth: "min(420px, calc(100vw - 2rem))",
  boxShadow: "0 8px 24px rgba(43, 48, 36, 0.12)",
};

export function Toaster() {
  return (
    <HotToaster
      position="bottom-right"
      gutter={10}
      containerStyle={{
        bottom: 16,
        right: 16,
        left: 16,
      }}
      toastOptions={{
        duration: 4000,
        className: "sassy-toast",
        style: {
          ...toastBase,
          background: "#FAFAF7",
          color: "#2B3024",
          border: "1px solid #DCE0D4",
        },
        success: {
          iconTheme: { primary: "#6E8143", secondary: "#F5F7EE" },
          style: {
            background: "#F5F7EE",
            color: "#3F482B",
            border: "1px solid #C7D6A8",
          },
        },
        error: {
          iconTheme: { primary: "#D96B60", secondary: "#FDF1EE" },
          style: {
            background: "#FDF1EE",
            color: "#9C4A3F",
            border: "1px solid #E9C3BC",
          },
        },
        loading: {
          iconTheme: { primary: "#6E8143", secondary: "#F5F7EE" },
          style: {
            background: "#F5F7EE",
            color: "#3F482B",
            border: "1px solid #D7DCCB",
          },
        },
      }}
    />
  );
}

import "@/app/globals.css";

export const metadata = {
  title: {
    default: "SpendWise | Expense Manager",
    template: "%s | SpendWise"
  },
  description: "Track spending, discover patterns, and take control of your money."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}

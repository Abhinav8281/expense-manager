/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#192524",
        forest: "#164e45",
        mint: "#ecf4ef",
        clay: "#e8794a",
        cream: "#fcfaf5"
      },
      boxShadow: {
        card: "0 18px 50px rgba(25, 37, 36, 0.08)"
      }
    }
  },
  plugins: []
};

const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

module.exports = {
  entry: {
    app: ['./assets/scss/main.scss'],             // <-- SCSS lives here
  },
  output: {
    filename: 'assets/js/main.js',                // tiny/unused js bundle, ok
    path: path.resolve(__dirname),                // write into theme root
    clean: false,
  },
  module: {
    rules: [
      { test: /\.js$/, exclude: /node_modules/, use: 'babel-loader' },
      {
        test: /\.s[ac]ss$/i,
        use: [
          MiniCssExtractPlugin.loader,
          'css-loader',
          // 'postcss-loader', // (optional) add if you want autoprefixer
          'sass-loader',
        ],
      },
    ],
  },
  plugins: [
    new MiniCssExtractPlugin({
      filename: 'assets/css/main.css',            // <-- matches functions.php
    }),
  ],
  mode: 'production'
};
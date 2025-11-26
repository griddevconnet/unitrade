module.exports = {
  plugins: {
    'postcss-flexbugs-fixes': {},
    'postcss-preset-env': {
      autoprefixer: {
        flexbox: 'no-2009'
      },
      stage: 3
    },
    // Explicitly disable postcss-normalize to avoid the dependency issue
    'postcss-normalize': false
  }
};

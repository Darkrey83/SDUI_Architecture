var fontCSS = `
  <head>
    <style type="text/css"> 
    @font-face {
      font-family: Mulish;
      src: url("file:///android_asset/fonts/Mulish-Bold.ttf");
      font-weight:bold;
    }
    @font-face {
      font-family: Mulish;
      src: url("file:///android_asset/fonts/Mulish-BoldItalic.ttf");
      font-weight: bold;
      font-style: italic;
    }
    @font-face {
      font-family: Mulish-Italic;
      src: url("file:///android_asset/fonts/Mulish-Italic.ttf");
      font-style: italic;
    }
    @font-face {
      font-family: Mulish;
      src: url("file:///android_asset/fonts/Mulish-Regular.ttf");
    }
    html *
    {
        font-family: Mulish !important;
    }
    </style>
  </head>`

export default fontCSS;
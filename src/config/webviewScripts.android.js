var webviewScripts = `
<script type='text/javascript' src='file:///android_asset/js/rangy-core.js'></script>
<script type='text/javascript' src='file:///android_asset/js/rangy-classapplier.js'></script>
<script type='text/javascript' src='file:///android_asset/js/rangy-serializer.js'></script>
<script type='text/javascript' src='file:///android_asset/js/rangy-textrange.js'></script>
<script type='text/javascript' src='file:///android_asset/js/rangy-highlighter.js'></script>
<script type='text/javascript'>

document.addEventListener("selectionchange", function() {
	console.log('Selection changed.'); 
	if(window.getSelection) {
		var text = window.getSelection().toString();
		var highJson = {"type": "isHighlight", "data": text.length};
        var tempJson = JSON.stringify(highJson);
		MYLOFT_BRIDGE.myloftMessage(tempJson);
	}
	});
	
	window.onscroll = function(){
		var headerFlag = (window.scrollY > 200 && window.scrollY > window.lastScrollPosition);
		if(window.lastSentEvent != headerFlag){
			var highJson = {"type": "scrollEvent", "data": headerFlag};
			var tempJson = JSON.stringify(highJson);
			MYLOFT_BRIDGE.myloftMessage(tempJson);
			window.lastSentEvent = headerFlag;
		}
		window.lastScrollPosition = window.scrollY;
	}

  window.onload = function(){
	  console.log("wnidow onload");
	  !function(){var e=function(e,n,t){if(n=n.replace(/^on/g,""),"addEventListener"in window)e.addEventListener(n,t,!1);else if("attachEvent"in window)e.attachEvent("on"+n,t);else{var o=e["on"+n];e["on"+n]=o?function(e){o(e),t(e)}:t}return e},n=document.querySelectorAll("a[href]");if(n)for(var t in n)n.hasOwnProperty(t)&&e(n[t],"onclick",function(e){(e.preventDefault(),MYLOFT_BRIDGE.myloftMessage(JSON.stringify({external_url_open:this.href})))})}();
  }

</script>

<style>
@font-face {
	font-family: Lora;
	src: url("file:///android_asset/fonts/Lora-Regular.ttf");
}

@font-face {
	font-family: Lato;
	src: url("file:///android_asset/fonts/Lato-Regular.ttf");
}

@font-face {
	font-family: Lato;
	src: url("file:///android_asset/fonts/Lato-Bold.ttf");
	font-weight: bold;
}

@font-face {
	font-family: PlayfairDisplay;
	src: url("file:///android_asset/fonts/PlayfairDisplay-Black.ttf");
	font-weight: 900;
}

@font-face {
	font-family: PlayfairDisplay;
	src: url("file:///android_asset/fonts/PlayfairDisplay-BoldItalic.ttf");
	font-weight: bold;
  font-style: italic;
}

html{
	user-select: auto !important;
	// font-size: 16px;
}

*{
	outline: none;
}

img {
	max-width: 100% !important;
	height: auto !important;
	overflow-x: scroll;
}

iframe {
	max-width: 100% !important;
}

pre {
	overflow: scroll;
}

.table-responsive {
	max-width: 100%;
	overflow-x: scroll
}

#mftarticleblob {
	word-wrap: break-word;
	font-size: 1.3rem;
	line-height: 1.5;
	// font-family: serif;
	font-family: "Lora";
	// margin-top: 60px !important;
}

.justifiedText {
	text-align: justify;
	text-justify: inter-word;
}

.myloft_highlight{
	background-color: #D0FF6B  !important;
}

.myloft_hr{
	height: 1px; 
	color: #ECEFF5; 
	background-color: #ECEFF5; 
	border: none;
}

mark {
	background-color: #fcf8e3 !important;
}

.dark {
	color: #fff !important;
}

.dark .myloft_hr{
	color: #333333; 
	background-color: #333333; 
}

.dark .myloft_highlight{
	color: black;
}

.dark h1,.dark h2,.dark p,.dark i,.dark a,.dark .first-letter,.dark .authorName a,.dark blockquote,.dark .subtitle {
	color: #fff !important;
}

.dark code {
	background: rgba(255,255,255,.1) !important;
}

.sepia {
	// background-color: #f4ecd8 !important;
	color: #3a3a3c !important;	
}

.sepia .myloft_hr{
	color: #E8DFC9; 
	background-color: #E8DFC9; 
}

.sepia h1,.sepia h2,.sepia p,.sepia i,.sepia a,.sepia .first-letter,.sepia .authorName a,.sepia blockquote,.sepia .subtitle {
	color: #3a3a3c !important;
}

.darkblue {
	color: #fff !important;
}

.darkblue .myloft_hr{
	color: #333333; 
	background-color: #8DA1D0; 
}

.darkblue .myloft_highlight{
	color: black;
}

.darkblue h1,.darkblue h2,.darkblue p,.darkblue i,.darkblue a,.darkblue .first-letter,.darkblue .authorName a,.darkblue blockquote,.darkblue .subtitle {
	color: #fff !important;
}

.darkblue code {
	background: rgba(255,255,255,.1) !important;
}

h1,h2,p,i,a,.first-letter,.authorName a {
  color: rgba(0, 0, 0, 0.84);
  text-rendering: optimizeLegibility;
}

h1 {
  font-family: "Playfair Display", serif;
	// font-size: 48px;
  font-size: 3rem;
  text-align: left;
  margin-bottom: 8px;
}

h2 {
  font-family: "Lato", sans-serif;
	// font-size: 26px;
  font-size: 1.625rem;
  font-weight: 700;
  padding: 0;
  text-align: left;
  line-height: 34.5px;
  letter-spacing: -0.45px;
}

h3 {
	font-family: "Lato", sans-serif;
}

p, i, a {
  margin-top: 21px;
  font-family: "Lora";
	// font-size: 21px;
  font-size: 1.3rem;
  letter-spacing: -0.03px;
  line-height: 1.58;
}

a {
  text-decoration: underline;
}

blockquote {
  font-family: "Playfair Display", serif;
	// font-size: 30px;
  font-size: 1.875rem;
  font-style: italic;
  letter-spacing: -0.36px;
  line-height: 44.4px;
  overflow-wrap: break-word;
  margin: 55px 0 33px 0;
  /* text-align: center; */
  color: rgba(0, 0, 0, 0.68);
  padding: 0 0 0 50px;
}

code {
	// font-size: 18px;
  font-size: 1.125rem;
  background: rgba(0,0,0,.07);
  border-radius: 2px;
  padding: 3px 5px;
}

.first-letter {
  overflow-wrap: break-word;
  font-family: "Playfair Display", serif;
	// font-size: 60px;
  font-size: 3.75rem;
  line-height: 60px;
  display: block;
  position: relative;
  float: left;
  margin: 0px 7px 0 -5px;
}

.subtitle {
  font-family: "Lato", sans-serif;
  color: rgba(0, 0, 0, 0.54);
  margin: 0 0 24px 0;
}

</style>
`;

export default webviewScripts;
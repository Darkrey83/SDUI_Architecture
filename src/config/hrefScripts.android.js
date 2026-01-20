var hrefScripts = `
<script type='text/javascript'>

  window.onload = function(){
	  console.log("wnidow onload");
	  !function(){var e=function(e,n,t){if(n=n.replace(/^on/g,""),"addEventListener"in window)e.addEventListener(n,t,!1);else if("attachEvent"in window)e.attachEvent("on"+n,t);else{var o=e["on"+n];e["on"+n]=o?function(e){o(e),t(e)}:t}return e},n=document.querySelectorAll("a[href]");if(n)for(var t in n)n.hasOwnProperty(t)&&e(n[t],"onclick",function(e){(e.preventDefault(),MYLOFT_BRIDGE.myloftMessage(JSON.stringify({external_url_open:this.href})))})}();
  }

</script>`

export default hrefScripts;
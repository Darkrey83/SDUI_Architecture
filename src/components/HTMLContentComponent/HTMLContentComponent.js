import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Platform,
  ScrollView
} from 'react-native';
import CustomWebView from '../CustomWebView';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import {
  Placeholder,
  PlaceholderMedia,
  PlaceholderLine,
  Fade,
} from 'rn-placeholder';
import config from '../../config/config';
import IOSWKWebView from '../MLWKWebView.ios';
import * as varProvider from '../../utils/VarProvider';

export default function HTMLContentComponent({
  htmlUrl,
  htmlString,
  componentIdentifier,
  height,
  data,
  headerTitle,
  screenNames = { Home: 'Home' },
}) {

  const [contentSourceInfo, setContentSourceInfo] = useState({
    type: 'html',
    sourceValue: '<p></p>',
  });
  const [htmlContent, setHtmlContent] = useState(''); // Raw HTML before processing
  const [loading, setLoading] = useState(true)
  const [renderReady, setRenderReady] = useState(false); // New state to control render readiness
  const [webViewError, setWebViewError] = useState(false);
  const [key, setKey] = useState(0); // For resetting WebView
  const [webViewHeight, setWebViewHeight] = useState(0);
  const [currentUrl, setCurrentUrl] = useState(''); // Add state for current URL
  const webviewRef = useRef(null);
  const navigation = useNavigation();
  const initialLoad = useRef(true);
  const isNavigatingToBrowser = useRef(false);
  const originalContent = useRef(''); // Stores the initial unprocessed HTML
  const whitelistedDomainArr = varProvider.whiteListedDomainList ? varProvider.whiteListedDomainList.split(',') : [];
  // console.log("whitelistedDomainArr", whitelistedDomainArr)
  const bridgeMessage = Platform.OS === 'ios' ? config.iosMessage : config.androidMessage;

  const onMyLOFTMessage = event => {
    if (event && event.nativeEvent && event.nativeEvent.data) {
      try {
        const data = JSON.parse(event.nativeEvent.data);

        if (data.type === "contentHeight") {
          setWebViewHeight(data.height);
          setLoading(false)
        }
      } catch (error) {
        console.error('Error parsing WebView message:', error);
      }
    }
  };

  const findHeight = () => {
    const fp = `
      (function() {
      function getContentHeight() {
        var body = document.body;
        var html = document.documentElement;
        var height = Math.max(
          body.scrollHeight,
          body.offsetHeight,
          html.clientHeight,
          html.scrollHeight,
          html.offsetHeight
        );
        return height;
      }
      var height = getContentHeight();
      var webJson = { type: "contentHeight", height: height };
      var tempJson = JSON.stringify(webJson);
      ${bridgeMessage}(tempJson);
    })();`;

    if (webviewRef.current) {
      if (Platform.OS === 'ios') {
        webviewRef.current.evaluateJavaScript(fp);
      } else {
        const script = fp.replace(/\n/g, ' ').trim(); // Avoid multiline issues
        webviewRef.current.injectJavaScript(script);
      }
    } else {
      console.error('Webview reference is not available');
    }
  };

  // SDUI Mapper(replication of existing widget)
  useEffect(() => {
    if (!htmlContent) return; // Skip if no content yet
    let finalHTML = htmlContent; // Start with the raw HTML

    // Apply data replacements if data is provided
    if (htmlContent && Array.isArray(data) && data.length > 0) {
      let processedHTML = '';
      data.forEach((item, index) => {
        let tempHTML = htmlContent; // Use original template for each item
        Object.keys(item).forEach(key => {
          // Basic replaceAll. Consider more robust templating if needed.
          const regex = new RegExp(`{{${key}}}`, 'g'); // correctly matches {{title}}, {{url}}, etc.
          tempHTML = tempHTML.replace(regex, item[key]);
        });
        processedHTML += tempHTML; // Accumulate if multiple data items map to content
      });
      finalHTML = processedHTML; // Update finalHTML with processed content
    }

    // Now determine the content type from the potentially updated HTML
    handleContentType(finalHTML || '<p>No content available.</p>'); // Pass the final processed HTML

    // Short timeout to ensure the content has been processed and state updates are applied
    setTimeout(() => {
      setRenderReady(true); // Ready to render the WebView content
    }, 300);
  }, [htmlContent, data]); // Rerun when htmlContent or data changes

  // Function to determine if content is HTML or PDF iframe
  const handleContentType = html => {
    // Regex to find an iframe with a .pdf source
    const pdfMatch = html.match(/<iframe.*?src=["'](.*?\.pdf.*?)["']/i); // Added 'i' for case-insensitive

    if (pdfMatch && pdfMatch[1]) {
      const pdfUrl = pdfMatch[1].trim(); // Get the captured URL
      // It's a PDF! Determine the correct source URI based on platform
      const pdfSourceUri =
        Platform.OS === 'ios'
          ? pdfUrl // iOS can handle PDF URIs directly
          : `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(pdfUrl)}`; // Android uses Google Docs Viewer

      setContentSourceInfo({ type: 'pdf', sourceValue: pdfSourceUri });
    } else {
      // It's regular HTML content
      setContentSourceInfo({ type: 'html', sourceValue: html });
    }
  };

  // Load initial content (fetch URL or use string)
  useEffect(() => {
    originalContent.current = htmlString || '<p></p>';
    loadContent();
  }, [htmlUrl, htmlString]); // Reload if props change

  // Handle screen focus for navigation reset
  useFocusEffect(
    React.useCallback(() => {
      // Reset navigation flag when screen comes into focus
      isNavigatingToBrowser.current = false;

      // If returning from somewhere else and WebView needs reset
      if (originalContent.current && !initialLoad.current) {
        setHtmlContent(originalContent.current);
        initialLoad.current = true;
        setKey(prevKey => prevKey + 1);

      }

      return () => {
        // Clean up when screen loses focus
      };
    }, [])
  );

  const isValidUrl = url => {
    try {
      new URL(url);
      return true;
    } catch (e) {
      return false;
    }
  };

  const loadContent = async () => {
    setContentSourceInfo({ type: 'html', sourceValue: '<p></p>' }); // Reset content source
    try {
      let content = '<p>No content available.</p>';
      if (htmlUrl && isValidUrl(htmlUrl)) {
        const response = await fetch(htmlUrl);
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        // Assuming JSON response with content.rendered field
        const fetchedData = await response.json();
        content = fetchedData?.content?.rendered || '<p>No content found.</p>';
      } else if (htmlString) {
        content = htmlString;
      }
      setHtmlContent(content); // Set the raw HTML content
      originalContent.current = content; // Store the original for reset
    } catch (err) {
      console.error('Error loading HTML content:', err);
      const errorHTML = '<p>Error loading content.</p>';
      setHtmlContent(errorHTML); // Set error HTML
      originalContent.current = errorHTML;
      setContentSourceInfo({ type: 'html', sourceValue: errorHTML }); // Ensure source is set on error
    }
  };

  const handleLoadStart = event => {
    // Additional loading state could be managed here
  };

  const handleLoad = event => {
    findHeight();
  };

  const handleLoadEnd = event => {
    initialLoad.current = false; // Mark initial load as complete
  };

  const handleError = event => {
    console.error('WebView error:', event.nativeEvent);
    setWebViewError(true);
  };

  const handleHttpError = event => {
    console.error('WebView HTTP error:', event.nativeEvent);
  };

  const renderError = () => {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load content</Text>
      </View>
    );
  };

  // Skeleton UI Component for loading state
  const renderSkeletonUI = () => {
    return (
      <View style={[styles.webViewWrapper, { height: height }]}>
        <View style={styles.contentContainer}>
          <Placeholder Animation={Fade}>
            <PlaceholderMedia style={styles.media} />
            <PlaceholderLine width={90} height={10} style={styles.line} />
            <PlaceholderLine width={80} height={10} style={styles.line} />
            <PlaceholderLine width={85} height={10} style={styles.line} />
          </Placeholder>
        </View>
      </View>
    );
  };

  const onNavigationStateChange = navState => {
    // Prevent duplicate processing if we've already decided to navigate externally
    if (isNavigatingToBrowser.current) {
      return;
    }

    // --- Allow the WebView to load its intended source URL ---
    if (navState.url === 'about:blank' ||
      navState.url.startsWith('data:text/html') ||
      navState.url === contentSourceInfo.sourceValue) {

      if (initialLoad.current && navState.loading === false) {
        // This might be the end of the initial load of the intended content.
        // Ensure height is calculated.
        findHeight();
        initialLoad.current = false; // Mark initial load complete
      }
      return;
    }

    // --- External link handling ---
    // Set flag to prevent duplicate navigation calls
    isNavigatingToBrowser.current = true;

    // Stop the WebView from navigating to the clicked URL internally
    if (webviewRef.current && webviewRef.current.stopLoading) {
      webviewRef.current.stopLoading();
    } else {
      console.warn("webviewRef is null or stopLoading method is missing.");
    }

    // Reset WebView content and key to ensure it goes back to the original HTML/PDF state
    setHtmlContent(originalContent.current);
    setKey(prevKey => prevKey + 1); // Forces remount

    if (
      (varProvider.halfAlertViewShown == null && varProvider.halfAlertViewShown != true) ||
      (varProvider.halfAlertViewShown != true && varProvider.checkIf24HoursPassed)
    ) {
      navigation.navigate('BrowserViewAlert', {
        refScreen: screenNames.Home,
        callBackOpenBrowser: () => {
          navigation.navigate('BrowserView', {
            url: navState.url,
            refScreen: screenNames.Home
          });
        }
      });
    } else {
      navigation.navigate('BrowserView', {
        url: navState.url,
        refScreen: screenNames.Home
      });
    }


  };

  const webViewSource =
    contentSourceInfo.type === 'pdf'
      ? { uri: contentSourceInfo.sourceValue } // Use the pre-calculated platform-specific URI
      : { html: contentSourceInfo.sourceValue }; // Use the final HTML string

  return (
    <ScrollView style={{ flexGrow: 1 }}>
      <View style={[styles.webViewWrapper, { height: height }]}>
        {headerTitle ? (
          <Text style={styles.componentIdentifierText}>{headerTitle}</Text>
        ) : (
          <Text style={styles.placeholderText}>No Title Available</Text>
        )}
        {loading ? renderSkeletonUI() : null}

        {renderReady && (
          Platform.OS === 'ios' ? (
            <IOSWKWebView
              key={key}
              style={[styles.webView, { minHeight: webViewHeight }]}
              ref={webviewRef}
              source={webViewSource}
              onLoadStart={handleLoadStart}
              onLoad={handleLoad}
              onLoadEnd={handleLoadEnd}
              onError={handleError}
              onHttpError={handleHttpError}
              renderError={renderError}
              messagingEnabled={true}
              onMessage={onMyLOFTMessage}
              openNewWindowInWebView={true}
              whiteListedDomains={whitelistedDomainArr}
              allowsPullToRefresh={false}
            />
          ) : (
            <CustomWebView
              key={key}
              ref={webviewRef}
              style={[styles.webView, { minHeight: webViewHeight }]}
              source={webViewSource}
              originWhitelist={['*']}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              allowFileAccess={true}
              onLoadStart={handleLoadStart}
              onLoad={handleLoad}
              onLoadEnd={handleLoadEnd}
              onError={handleError}
              onHttpError={handleHttpError}
              renderError={renderError}
              onNavigationStateChange={onNavigationStateChange}
              onChange={event => {
                onMyLOFTMessage(event);
              }}
              mixedContentMode="compatibility"
            // nestedScrollEnabled={true}
            />
          )
        )}
      </View>
    </ScrollView>

  );
}

const styles = StyleSheet.create({
  webViewWrapper: {
    marginVertical: 10,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  webView: {
    flex: 1,
    backgroundColor: '#fff',
  },
  titleContainer: {
    padding: 8,
  },
  contentContainer: {
    flex: 1,
    padding: 12,
  },
  media: {
    height: 200,
    width: '100%',
    marginBottom: 10,
    borderRadius: 4,
  },
  line: {
    marginTop: 8,
    borderRadius: 4,
  },
  componentIdentifierText: {
    fontSize: 16,
    fontWeight: 'bold',
    padding: 8,
    color: '#333',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  errorText: {
    color: 'red',
    fontSize: 16,
  },
});
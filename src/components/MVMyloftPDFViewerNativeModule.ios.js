//  Created by react-native-create-bridge

import { NativeEventEmitter, NativeModules } from 'react-native'
import * as varProvider from '../utils/VarProvider';

const { MVMyloftPDFViewer } = NativeModules
const pdfViewerEventEmitter = new NativeEventEmitter(MVMyloftPDFViewer);

pdfViewerEventEmitter.addListener(
  'ViewerWillDismiss',
  (obj) => {
  }
);


export default {
  openViewer(pdfUrl, pdfId, title, hideOptions) {
    if (!hideOptions) {
      hideOptions = false;
    }
    varProvider.isPDFOpen = true;
    varProvider.currentArticleId = pdfId;
    MVMyloftPDFViewer.openViewer(pdfUrl, pdfId, title, hideOptions);
    return pdfViewerEventEmitter;
  },
  refreshTagList(tagList) {
    MVMyloftPDFViewer.refreshTagList(tagList);
  },
  refreshHighlightList(highlightList) {
    MVMyloftPDFViewer.refreshHighlights(highlightList);
  },
  refreshAllTagList(allTagList) {
    MVMyloftPDFViewer.refreshAllTagList(allTagList);
  },
  closeViewer() {
    varProvider.isPDFOpen = false;
    MVMyloftPDFViewer.closeViewer();
  },
  populateThemeData(theamColor) {
    MVMyloftPDFViewer.populateThemeData(theamColor);
  }
}

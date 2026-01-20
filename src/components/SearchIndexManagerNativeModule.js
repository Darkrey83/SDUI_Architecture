//  Created by react-native-create-bridge
import { NativeModules, NativeEventEmitter, Platform } from 'react-native'

const { SearchIndexManager } = NativeModules;
if (Platform.OS == "ios") {
  SearchIndexManager.initialize();
}

this.eventEmitter = new NativeEventEmitter(SearchIndexManager);

export default {
  // [{ "title":"" , "id":"article_id"}]
  eventEmitter,
  indexArticles(articles) {
    return SearchIndexManager.indexArticles(articles)
  },
  // ["article_id","article_id_2"]
  removeIndices(articleIds) {
    return SearchIndexManager.removeIndices(articleIds)
  },
  removeAllIndices() {
    return SearchIndexManager.removeAllIndices()
  },
  async getDocumentPath(callback) {
    let data = await SearchIndexManager.getDocumentPath()
    return data;
  }
}
